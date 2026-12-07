export type {
  BarcodeFormat,
  BarcodeResult,
  Code128Result,
  Code128Set,
  Code39Result,
  Ean13Result,
  Ean8Result,
  Itf14Result,
  TextGroup,
  UpcAResult,
} from './barcode-codec'
export {
  code39Checksum,
  ean13Checksum,
  encodeBarcode,
  encodeCode128,
  encodeCode39,
  encodeEAN13,
  encodeEAN8,
  encodeITF14,
  encodeUPCA,
  mod10Checksum,
} from './barcode-codec'
