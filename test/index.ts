import { test } from '@substrate-system/tapzero'
import { signal } from '@preact/signals'
import { RequestState, type RequestFor } from '../src/index.js'
import { RequestModel } from '../src/model.js'

test('RequestModel exposes state, start, resolve, and error', t => {
    t.plan(4)
    const model = new RequestModel()
    t.equal(typeof model.state, 'object', 'state is a signal object')
    t.equal(typeof model.start, 'function', 'start is a function')
    t.equal(typeof model.resolve, 'function', 'resolve is a function')
    t.equal(typeof model.error, 'function', 'error is a function')
})

test('RequestModel initial state has pending false and error null', t => {
    t.plan(3)
    const model = new RequestModel<string>()
    t.equal(model.state.value.pending, false, 'pending should be false')
    t.equal(model.state.value.data, null, 'data should be null')
    t.equal(model.state.value.error, null, 'error should be null')
})

test('RequestModel.start sets pending and clears error', t => {
    t.plan(2)
    const model = new RequestModel<string>()
    model.error(new Error('previous error'))
    model.start()
    t.equal(model.state.value.pending, true, 'pending should be true')
    t.equal(model.state.value.error, null, 'error should be cleared')
})

test('RequestModel.start preserves existing data', t => {
    t.plan(2)
    const model = new RequestModel<string>('existing data')
    model.start()
    t.equal(model.state.value.pending, true, 'pending should be true')
    t.equal(model.state.value.data, 'existing data', 'data preserved')
})

test('RequestModel.resolve stores data and clears pending and error', t => {
    t.plan(3)
    const model = new RequestModel<string>()
    model.start()
    model.resolve('response data')
    t.equal(model.state.value.pending, false, 'pending should be false')
    t.equal(model.state.value.data, 'response data', 'data should be set')
    t.equal(model.state.value.error, null, 'error should be null')
})

test('RequestModel.resolve clears a previous error', t => {
    t.plan(2)
    const model = new RequestModel<string>()
    model.error(new Error('previous error'))
    model.resolve('success data')
    t.equal(model.state.value.data, 'success data', 'data should be set')
    t.equal(model.state.value.error, null, 'error should be cleared')
})

test('RequestModel.error stores error and clears pending and data', t => {
    t.plan(3)
    const model = new RequestModel<string>('some data')
    model.start()
    const err = new Error('request failed')
    model.error(err)
    t.equal(model.state.value.pending, false, 'pending should be false')
    t.equal(model.state.value.data, null, 'data should be null')
    t.equal(model.state.value.error, err, 'error should be set')
})

test('RequestModel retry: error -> start -> resolve', t => {
    t.plan(4)
    const model = new RequestModel<string>()
    model.start()
    model.error(new Error('first failure'))
    t.ok(model.state.value.error, 'should have error from first attempt')
    model.start()
    t.equal(model.state.value.error, null, 'error cleared by start')
    model.resolve('success')
    t.equal(model.state.value.data, 'success', 'should have success data')
    t.equal(model.state.value.error, null, 'error should be cleared')
})

test('RequestModel state subscribers observe transitions', t => {
    t.plan(5)
    const model = new RequestModel<string>()
    const seen = []
    model.state.subscribe(v => seen.push(v))
    t.equal(seen.length, 1, 'subscriber fires on subscribe')
    model.start()
    t.equal(seen[1].pending, true, 'observes start')
    model.resolve('data')
    t.equal(seen[2].data, 'data', 'observes resolve')
    model.error(new Error('boom'))
    t.equal(seen[3].error.message, 'boom', 'observes error')
    model.start()
    t.equal(seen[4].pending, true, 'observes retry start')
})

test('RequestModel instances are independent', t => {
    t.plan(4)
    const a = new RequestModel<string>()
    const b = new RequestModel<string>()
    a.resolve('only in a')
    t.equal(a.state.value.data, 'only in a', 'a has data')
    t.equal(b.state.value.data, null, 'b unaffected')
    b.resolve('only in b')
    t.equal(a.state.value.data, 'only in a', 'a unchanged')
    t.equal(b.state.value.data, 'only in b', 'b has data')
})

test('RequestModel preserves falsy initial data', t => {
    t.plan(6)
    t.equal(new RequestModel<number>(0).state.value.data, 0,
        'zero is preserved')
    t.equal(new RequestModel<boolean>(false).state.value.data, false,
        'false is preserved')
    t.equal(new RequestModel<string>('').state.value.data, '',
        'empty string is preserved')
    t.equal(new RequestModel<string>().state.value.data, null,
        'omitted data is null')
    t.equal(new RequestModel<string>(undefined).state.value.data, null,
        'undefined data is null')
    t.equal(new RequestModel<string | null>(null).state.value.data, null,
        'null data is null')
})

test('RequestState creates initial state with null data', t => {
    t.plan(3)
    const state = RequestState<string>()
    t.equal(state.pending, false, 'pending should be false')
    t.equal(state.data, null, 'data should be null')
    t.equal(state.error, null, 'error should be null')
})

test('RequestState creates initial state with provided data', t => {
    t.plan(3)
    const initialData = { id: 1, name: 'test' }
    const state = RequestState<typeof initialData>(initialData)
    t.equal(state.pending, false, 'pending should be false')
    t.deepEqual(state.data, initialData, 'data should match initial data')
    t.equal(state.error, null, 'error should be null')
})

test('RequestState preserves falsy initial data', t => {
    t.plan(6)
    t.equal(RequestState<number>(0).data, 0, 'zero is preserved')
    t.equal(RequestState<boolean>(false).data, false, 'false is preserved')
    t.equal(RequestState<string>('').data, '', 'empty string is preserved')
    t.equal(RequestState<string>().data, null, 'omitted data is null')
    t.equal(RequestState<string>(undefined).data, null,
        'undefined data is null')
    t.equal(RequestState<string | null>(null).data, null, 'null data is null')
})

test('RequestState.start sets pending to true', t => {
    t.plan(3)
    const req = signal(RequestState<string>())
    RequestState.start(req)
    t.equal(req.value.pending, true, 'pending should be true after start')
    t.equal(req.value.data, null, 'data should remain null')
    t.equal(req.value.error, null, 'error should remain null')
})

test('RequestState.start preserves existing data', t => {
    t.plan(2)
    const req = signal(RequestState<string>('existing data'))
    RequestState.start(req)
    t.equal(req.value.pending, true, 'pending should be true')
    t.equal(req.value.data, 'existing data', 'data should be preserved')
})

test('RequestState.start clears a previous error', t => {
    t.plan(2)
    const req = signal(RequestState<string>())
    RequestState.error(req, new Error('Previous error'))
    RequestState.start(req)
    t.equal(req.value.pending, true, 'pending should be true')
    t.equal(req.value.error, null, 'error should be cleared')
})

test('RequestState.error sets error on the request', t => {
    t.plan(1)
    const req = signal(RequestState<string>())
    const testError = new Error('Test error')
    RequestState.error(req, testError)
    t.equal(req.value.error, testError, 'error should be set')
})

test('RequestState.error', t => {
    t.plan(3)
    const req = signal(RequestState<string>('some data'))
    RequestState.start(req)
    const testError = new Error('Request failed')
    RequestState.error(req, testError)
    t.equal(req.value.pending, false, 'pending should be false')
    t.equal(req.value.data, null, 'data should be null')
    t.equal(req.value.error, testError, 'error should be set')
})

test('RequestState.set is not exposed', t => {
    t.plan(2)
    t.equal(typeof RequestState.set, 'undefined', 'set should be removed')
    t.equal(typeof RequestState.resolve, 'function', 'resolve should exist')
})

test('RequestState.resolve updates data and clears error', t => {
    t.plan(2)
    const req = signal(RequestState<string>())
    RequestState.resolve(req, 'new data')
    t.equal(req.value.data, 'new data', 'data should be updated')
    t.equal(req.value.error, null, 'error should be null')
})

test('RequestState.resolve clears previous error', t => {
    t.plan(2)
    const req = signal(RequestState<string>())
    RequestState.error(req, new Error('Previous error'))
    RequestState.resolve(req, 'success data')
    t.equal(req.value.data, 'success data', 'data should be set')
    t.equal(req.value.error, null, 'error should be cleared')
})

test('RequestState.resolve', t => {
    t.plan(2)
    const req = signal(RequestState<string>())
    RequestState.start(req)
    RequestState.resolve(req, 'response data')
    t.equal(req.value.pending, false, 'pending should be false')
    t.equal(req.value.data, 'response data', 'data should be set')
})

test('Complete request lifecycle: start -> resolve', t => {
    t.plan(6)
    const req = signal(RequestState<{ id: number }>())

    // Initial state
    t.equal(req.value.pending, false, 'should start not pending')
    t.equal(req.value.data, null, 'should start with null data')
    t.equal(req.value.error, null, 'should start with null error')

    // Start request
    RequestState.start(req)
    t.equal(req.value.pending, true, 'should be pending after start')

    // Set successful response
    RequestState.resolve(req, { id: 123 })
    t.deepEqual(req.value.data, { id: 123 }, 'should have response data')
    t.equal(req.value.error, null, 'should have no error')
})

test('Complete request lifecycle: start -> error', t => {
    t.plan(3)
    const req = signal(RequestState<string>())

    // Start request
    RequestState.start(req)
    t.equal(req.value.pending, true, 'should be pending')

    // Set error response
    const error = new Error('Network error')
    RequestState.error(req, error)
    t.equal(req.value.error, error, 'should have error')
    t.equal(req.value.data, null, 'should still have null data')
})

test('Retry scenario: error -> start -> resolve', t => {
    t.plan(4)
    const req = signal(RequestState<string>())

    // First attempt fails
    RequestState.start(req)
    RequestState.error(req, new Error('First failure'))
    t.ok(req.value.error, 'should have error from first attempt')

    // Retry
    RequestState.start(req)
    t.equal(req.value.error, null, 'error should be cleared by start')

    // Success
    RequestState.resolve(req, 'success')
    t.equal(req.value.data, 'success', 'should have success data')
    t.equal(req.value.error, null, 'error should be cleared')
})

test('Works with custom error types', t => {
    t.plan(2)
    interface CustomError {
        statusCode: number
        message: string
    }

    const req = signal(RequestState<string, CustomError>())
    const customError: CustomError = {
        statusCode: 404,
        message: 'Not Found'
    }

    RequestState.error(req, customError)
    t.equal(req.value.error?.statusCode, 404,
        'should preserve custom error structure')
    t.equal(req.value.error?.message, 'Not Found',
        'should preserve error message')
})

test('Works with complex data types', t => {
    t.plan(1)
    interface User {
        id: number
        name: string
        metadata: {
            createdAt: string
            tags: string[]
        }
    }

    const req = signal(RequestState<User>())
    const user: User = {
        id: 1,
        name: 'Alice',
        metadata: {
            createdAt: '2024-01-01',
            tags: ['admin', 'verified']
        }
    }

    RequestState.resolve(req, user)
    t.deepEqual(req.value.data, user, 'should handle complex nested objects')
})

test('Multiple sequential updates', t => {
    t.plan(3)
    const req = signal(RequestState<number>())

    RequestState.resolve(req, 1)
    t.equal(req.value.data, 1, 'first update')

    RequestState.resolve(req, 2)
    t.equal(req.value.data, 2, 'second update')

    RequestState.resolve(req, 3)
    t.equal(req.value.data, 3, 'third update')
})

test('Signal reactivity triggers on state changes', t => {
    t.plan(5)
    const req = signal(RequestState<string>())
    let callCount = 0
    const lastValues: RequestFor<string, Error>[] = []

    // Subscribe to signal changes
    const unsubscribe = req.subscribe(value => {
        callCount++
        lastValues.push(value)
    })

    // Initial subscription fires immediately
    t.equal(callCount, 1, 'should fire on subscription')

    // Trigger changes
    RequestState.start(req)
    t.equal(callCount, 2, 'should fire on start')
    t.equal(lastValues[1]?.pending, true, 'should reflect pending state')

    RequestState.resolve(req, 'data')
    t.equal(callCount, 3, 'should fire on resolve')
    t.equal(lastValues[2]?.data, 'data', 'should reflect new data')

    unsubscribe()
})

test('all done', () => {
    if (window) {
        // @ts-expect-error tests
        window.testsFinished = true
    }
})
