import { createModel, type ReadonlySignal, signal } from '@preact/signals'
import { type RequestFor, RequestState } from './index.js'

/**
 * Build the request model factory. Each call to the created model
 * produces an independent instance with its own `state` signal and
 * `start` / `resolve` / `error` actions.
 */
function requestFactory<T = any, E = Error> (init?: T) {
    const state = signal<RequestFor<T, E>>(RequestState<T, E>(init))

    return {
        state: state as ReadonlySignal<RequestFor<T, E>>,
        start () {
            state.value = { ...state.value, pending: true, error: null }
        },
        resolve (data: T) {
            state.value = { pending: false, data, error: null }
        },
        error (err: E) {
            state.value = { data: null, pending: false, error: err }
        }
    }
}

/**
 * An instantiable request state model built with `createModel`.
 *
 * Create an instance with `new RequestModel()` (optionally typing the
 * data and error: `new RequestModel<string>()`). The instance owns a
 * single read-only `state` signal and `start`, `resolve`, and `error`
 * actions.
 */
export const RequestModel = createModel(requestFactory)
