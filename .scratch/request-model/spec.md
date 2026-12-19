# Request state model

**Status:** ready-for-agent

## Problem Statement

Consumers can manage request state with the existing functions, but cannot
instantiate it as a Preact signals model that groups state and actions. The
existing initializer also discards valid falsy data.

## Solution

Provide a request model alongside the existing API. Both APIs retain falsy
initial values and use `resolve` to record a successful result.

## User Stories

1. As a library consumer, I want an instantiable request model, so that I can
   observe request state and invoke its actions together.
2. As a library consumer, I want both APIs to retain falsy initial data, so
   that valid values are not mistaken for an empty request.
3. As a library consumer, I want consistent request transitions, so that I
   can use either API with the same expectations.

## Implementation Decisions

- Export `RequestModel` from the package's `/model` import path, using
  `createModel` from `@preact/signals`.
- Each instance owns one signal containing the existing request state shape:
  `pending`, `data`, and `error`. Expose it as `state`, with a read-only
  signal type. Support typed data and errors and optional initial data.
- The model exposes `start()`, `resolve(data)`, and `error(err)` methods.
  `start` sets pending, preserves data, and clears the error. `resolve`
  clears pending and the error and stores data. `error` clears pending and
  data and stores the error.
- Rename the existing `RequestState.set` operation to `RequestState.resolve`.
  Remove `set` rather than retaining an alias. This is a breaking API change.
  Preserve the existing function-based API and its signal-based operations.
- In both APIs, omitted, `undefined`, or `null` initial data yields `null`;
  preserve other supplied values, including `0`, `false`, and the empty
  string. Initial pending is false and initial error is null.
- Keep `when` as a standalone utility. Update usage documentation to show
  the actual APIs and explain the breaking rename.

## Testing Decisions

- Test observable behavior through the existing public request API and the
  new model API, rather than internal implementation details. The existing
  request state tests provide prior art for transitions and subscriptions.
- Exercise initialization, falsy values, successful and failed requests,
  retries, and signal notifications through both applicable APIs. Verify
  separate model instances have independent state.
- Verify the model's state is read-only at the TypeScript interface and that
  typed data and custom errors work. Verify the package import path and
  published module formats and declarations resolve after building.
- Verify `set` is no longer exposed and `resolve` is available on the
  existing API.

## Out of Scope

- Changing or wrapping the standalone `when` utility.
- Adding request execution, networking, or new request lifecycle behavior.
- Keeping a compatibility alias for `set`.

## Further Notes

The model follows the Preact signals model pattern described in the
[signals guide](https://preactjs.com/guide/v11/signals/#models).
