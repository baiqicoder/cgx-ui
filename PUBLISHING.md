# 发布指南（npm + GitHub Actions）

本仓库通过 tag 触发发布：推一个 `vX.Y.Z` 的 tag，GitHub Actions 会自动
类型检查 → 构建 → 发布到 npmjs → 把 `dist` 打包挂到 GitHub Release。

- 工作流：`.github/workflows/release.yml`
- 包名：`cgx-ui`（npmjs 公开包，`publishConfig.access = public`）
- 发布内容：`package.json` 的 `files` 只有 `dist`（加上自动包含的 `README.md` / `LICENSE` / `package.json`）

## 一、配置 npm 凭据（二选一）

### 方式 A：NPM_TOKEN（首次发布必须用这个）

1. 登录 <https://www.npmjs.com> → 头像 → **Access Tokens** → **Generate New Token**
   - 选 **Automation**（CI 用，绕过 2FA）；或选 **Granular Token**，包选 `cgx-ui`、权限给 Read and write。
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
5. `npm publish --access public --provenance --ignore-scripts`
6. 把 `dist` 打成 `cgx-ui-dist.zip` 挂到 GitHub Release

## 四、注意事项

- `--provenance` 要求**仓库和包都是 public**；若仓库是私有的，把 `release.yml` 里该参数删掉。
- 工作流里 publish 用了 `--ignore-scripts`，因为 `prepublishOnly` 会再构建一遍；本地手动 `npm publish` 时 `prepublishOnly`（typecheck + build）会正常执行。
- 发布前本地可以先自查：
  ```powershell
  npm run build
  npm pack --dry-run
  ```
