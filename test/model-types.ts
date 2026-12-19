// Type-level verification for the RequestModel public API.
// esbuild strips types in the runtime bundle, so this file is checked with
// `tsc --noEmit` rather than the tapout suite. A passing `tsc` run means the
// read-only state and typed data/error contracts hold.
import { RequestModel } from '../src/model.js'

const model = new RequestModel<string>()

// The public state signal is read-only: assigning to it is a type error.
// @ts-expect-error state.value is read-only
model.state.value = { pending: false, data: 'x', error: null }

// resolve accepts correctly typed data.
model.resolve('hello')

// Custom error types are accepted by error().
interface AppError { code: number }
const errModel = new RequestModel<string, AppError>()
errModel.error({ code: 500 })

// start() takes no arguments.
model.start()
