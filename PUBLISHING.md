# 发布指南（npm + GitHub Actions）

本仓库通过 tag 触发发布：推一个 `vX.Y.Z` 的 tag，GitHub Actions 会自动
类型检查 → 构建 → 发布到 npmjs → 把 `dist` 打包挂到 GitHub Release。

- 工作流：`.github/workflows/release.yml`
- 包名：`cgx-ui`（npmjs 公开包，`publishConfig.access = public`）
- 发布内容：`package.json` 的 `files` 只有 `dist`（加上自动包含的 `README.md` / `LICENSE` / `package.json`）

## 一、配置 npm 凭据（二选一）

### 方式 A：NPM_TOKEN（首次发布必须用这个）

1. 登录 <https://www.npmjs.com> → 头像 → **Access Tokens** → **Generate New Token**
   - 选 **Classic → Automation**（CI 用，天然绕过 2FA，最省事）；或
   - 选 **Granular Token**，以下三项必须都满足，否则会失败：
     - Packages and scopes：**All packages**（首次发布时 `cgx-ui` 还不存在，选不了 Only select packages）
     - Permissions：**Read and write**
     - **勾选 Bypass two-factor authentication**（不勾 → publish 报 `EOTP`）
2. GitHub 仓库 → **Settings → Secrets and variables → Actions → New repository secret**
   - Name：`NPM_TOKEN`
   - Secret：粘贴上一步生成的 token

> token 只贴在 GitHub Secret 里，不要写进仓库文件、不要发到聊天里。

### 方式 B：npm Trusted Publishing（OIDC，免 token）

包在 npmjs 上已存在之后，可以在 npmjs 的包设置里配置 **Trusted Publisher**：

- Provider：GitHub Actions
- Repository：`baiqicoder/cgx-ui`
- Workflow：`release.yml`

配好后工作流里没有 `NPM_TOKEN` 时会自动走 OIDC 发布（会先把 npm CLI 升到最新）。
**首次发布前包还不存在，配不了 Trusted Publisher，所以第一次必须走方式 A。**

## 二、发布一次

```powershell
# 1. 改版本号（tag 必须和 package.json 的 version 完全一致，工作流会校验）
npm version patch --no-git-tag-version    # 或手动改 package.json 的 version

# 2. 提交并打 tag，推到 GitHub（注意本仓库 origin 是 gitea，GitHub 是 github 这个 remote）
git add -A
git commit -m "chore(release): v0.1.1"
git tag v0.1.1
git push github main --tags
```

推送后在 GitHub → Actions → **Release** 看进度，完成后验证：

```powershell
npm view cgx-ui version
npm view cgx-ui dist.tarball
```

## 三、工作流做了什么

1. `npm ci` → `npm run build`（`vite build && node scripts/gen-styles.mjs`）
2. 校验 tag 与 `package.json` 的 `version` 一致
3. 校验 `dist/cgx-ui.js` / `cgx-ui.umd.cjs` / `cgx-ui.css` / `index.d.ts` 非空，并 `npm pack --dry-run` 打印包内清单
4. `npm view` 查该版本是否已发布 —— 已发布就跳过（重跑 tag 不会失败）
5. `npm publish --access public --provenance --ignore-scripts`，随后用 `npm view` 复核版本是否真的上线
   （没上线 = 只是进了 staging，见下面「staged 发布」）
6. 把 `dist` 打成 `cgx-ui-dist.zip` 挂到 GitHub Release

## 四、排错

### 报 `npm error code ENEEDAUTH`（`need auth This command requires you to be logged in`）

这条的含义是 **npm 根本没拿到 registry 的认证 token**，不是权限不足（权限不足是 `E403` / `EOTP`）。
按顺序查三处：

1. **日志里「认证方式：」那行写的是哪个**（「发布到 npm」步骤最开头）
   - 写 `npm Trusted Publishing（OIDC，无需 token）` → 说明 `secrets.NPM_TOKEN` 是**空的**，走了 OIDC 分支。
     首次发布（npm 上还没有这个包）走 OIDC 必然失败，必须用方式 A。
   - 写 `认证方式：NPM_TOKEN` → 再看下一行 `token 长度=…`，长度是 0 或明显不对就是 secret 内容有问题。
2. **secret 建在哪**：必须是 Settings → Secrets and variables → Actions 的 **Repository secrets**，Name 精确为 `NPM_TOKEN`。
   建在 **Environment secrets**（例如本仓库有 `github-pages` 环境）或 **Variables** 里，`secrets.NPM_TOKEN` 都是空值。
3. **token 本身**：npmjs → Access Tokens 里确认没被撤销 / 没过期；复制时别把首尾空格、换行、引号带进去
   （工作流已自动清理空白和引号，并会打印 `npm whoami =>` 自检结果）。

> 另注：npmjs 已公告 2FA-bypass 的 Granular Token 将不能再直接发布（预计 2027-01）。
> 包发出来之后建议改用方式 B（Trusted Publishing / OIDC），或改用 Classic **Automation** token。

### 报 `EOTP` / `requires a one-time password`

Granular Token 没勾 **Bypass two-factor authentication**。此时 `npm whoami` 是**成功**的（token 有效），
只有真正 publish 那一刻才会要 OTP —— 因为 token 有读权限、但没有免 2FA 的写权限。

修法：npmjs → Access Tokens → 该 token → 编辑并勾上 **Bypass two-factor authentication**；
改不了就删掉重建（勾上该项），再把新值覆盖到 GitHub Secret `NPM_TOKEN`，然后重跑发布。

### 报 `E403` `You do not have permission to publish "cgx-ui"`

Granular Token 的 Packages and scopes 选了 **Only select packages**，而 `cgx-ui` 在 npm 上还不存在、选不上。
改成 **All packages**，或改用 Classic **Automation** token。

### 报 `E_STAGE_REQUIRED`，或者工作流显示成功但 `npm view cgx-ui@X.Y.Z` 查不到

npm 已限制「绕过 2FA 的 token」直接 publish：这类 token 只能把包**暂存**到 staging，
必须由维护者带 2FA 批准才会真正上线。首次发布时 npm 会先放一个占位版本 `0.0.0-stage`
（描述是 Temporary package placeholder for staged publishing），这是正常的。

批准步骤：

1. 打开 <https://www.npmjs.com> → 头像 → **Staged Packages**
2. 找到 `cgx-ui@X.Y.Z`，确认内容后点 **Approve**，按提示输入 2FA 验证码
3. 批准后版本才会上 npm；再跑一次工作流会跳过 publish、只补建 GitHub Release

命令行也可以（需要 npm CLI ≥ 11.15.0、Node ≥ 22.14.0）：

```powershell
npm stage list                          # 看 stage-id
npm stage view <stage-id>               # 看详情
npm stage approve <stage-id>            # 批准（会要 2FA）
```

> 批过一次之后，建议把凭据换成方式 B（Trusted Publishing / OIDC），就不用再跟 token 和 2FA 绕过斗了。

### 占位版本 `0.0.0-stage` 怎么删

`0.0.0-stage` 是 staged 发布时 npm 自动放的占位版本，批准后**不会**自动消失，
但也不影响使用（`latest` 已指向正式版本，`npm i cgx-ui` 装到的是正式版）。

想清掉它**只能由人在本地带 2FA 执行，工作流删不了**：

> 仓库里的 `NPM_TOKEN` 是「绕过 2FA 的 Granular token」，npm 明确禁止这类 token 做 unpublish，
> 在 CI 里跑必然报
> `403 ... Granular access tokens that bypass two-factor authentication may not perform this action`。
> 所以 `release.yml` 里没有、也不该有 unpublish job。

```powershell
npm login                                      # 浏览器登录
npm unpublish cgx-ui@0.0.0-stage --otp=123456  # 123456 换成认证器里的 6 位验证码
npm logout
```

- 必须在**发布后 72 小时内**，超了 npm 的 unpublish 政策会拒绝（要走支持工单）。
- 删单个版本不需要 `--force`（`--force` 是删整个包才要）。
- 不想删也行：一个 0 下载的占位版本没有实际危害，npm 也不会自动清理。
- 网页端只能「整包删除」，删单个版本必须用 CLI。

### 报 `E403 ... bypass two-factor authentication may not perform this action`

这是 npm 对「绕过 2FA 的 Granular token」的限制，受影响的不止 publish：

| 操作 | 2FA-bypass Granular token 能否执行 |
|---|---|
| `npm publish`（直接发布） | ❌ 只能转成 `npm stage publish` 暂存 |
| `npm stage publish` | ✅ |
| `npm unpublish` / `npm deprecate` / `npm owner` / `npm dist-tag` 等写操作 | ❌ 必须人工带 2FA |

要做这些操作只有两条路：本地 `npm login` + OTP（见上一节），
或者把凭据换成 Trusted Publishing（OIDC，只能 publish）。

### 中文 commit message 变成乱码（`å…` / `潞贸脫脙`）

Windows 上 PowerShell 5.1 的 `[Console]::OutputEncoding` 是 GBK（gb2312），
`git commit -m "中文…"` 这种**把中文写在命令行参数里**的提交会被按 GBK 字节写进 git 对象，
GitHub 上就显示成 `ci(release): publish å…` 这种乱码。

避免方式（任选其一）：

```powershell
# 1) 把 message 写成 UTF-8 文件，用 -F 读（最稳）
#    用编辑器/工具把 msg.txt 存为 UTF-8
git commit -F msg.txt

# 2) 把 PowerShell 的输出编码切成 UTF-8 再提交
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
git commit -m "ci(release): 中文说明"

# 3) 用 pwsh 7（默认 UTF-8）
```

已经推上 GitHub 的乱码提交，可以用 `git commit --amend -F msg.txt` / `git rebase` 重写后再强推：

```powershell
git push github main --force-with-lease
git tag -f v0.1.0 <新 HEAD>
git push github v0.1.0 --force
```

## 五、注意事项

- `--provenance` 要求**仓库和包都是 public**；若仓库是私有的，把 `release.yml` 里该参数删掉。
- 工作流里 publish 用了 `--ignore-scripts`，因为 `prepublishOnly` 会再构建一遍；本地手动 `npm publish` 时 `prepublishOnly`（typecheck + build）会正常执行。
- 发布前本地可以先自查：
  ```powershell
  npm run build
  npm pack --dry-run
  ```

## 六、手动触发一次发布

`release.yml` 支持 `workflow_dispatch`：GitHub → Actions → **Release** → **Run workflow**（分支选 `main`）。
版本号取自 `package.json`，不要求先打 tag，适合补发 / 重试；npm 上已有该版本时会自动跳过 publish。

手动触发只走「构建 → 发布 → 建 Release」这一条路，没有删除版本的选项
（删版本必须本地带 2FA，见「占位版本 `0.0.0-stage` 怎么删」）。