import { TextEncoder, TextDecoder } from 'node:util'
globalThis.TextEncoder ??= TextEncoder
globalThis.TextDecoder ??= TextDecoder

import { serialize, deserialize } from 'node:v8'
globalThis.structuredClone ??= (value) => deserialize(serialize(value))
