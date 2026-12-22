# state
[![tests](https://img.shields.io/github/actions/workflow/status/substrate-system/state/nodejs.yml?style=flat-square)](https://github.com/substrate-system/state/actions/workflows/nodejs.yml)
[![types](https://img.shields.io/npm/types/@substrate-system/state?style=flat-square)](README.md)
[![module](https://img.shields.io/badge/module-ESM%2FCJS-blue?style=flat-square)](README.md)
[![semantic versioning](https://img.shields.io/badge/semver-2.0.0-blue?logo=semver&style=flat-square)](https://semver.org/)
[![Common Changelog](https://nichoth.github.io/badge/common-changelog.svg)](./CHANGELOG.md)
[![install size](https://flat.badgen.net/packagephobia/install/@substrate-system/state)](https://packagephobia.com/result?p=@substrate-system/state)
[![gzip size](https://flat.badgen.net/bundlephobia/minzip/@substrate-system/routes)](https://bundlephobia.com/package/@substrate-system/state)
[![license](https://img.shields.io/badge/license-Big_Time-blue?style=flat-square)](LICENSE)


Helpful pieces for application state.

<details><summary><h2>Contents</h2></summary>

<!-- toc -->

- [Install](#install)
- [Example](#example)
  * [`RequestFor`](#requestfor)
  * [With Signals](#with-signals)
  * [RequestModel](#requestmodel)
- [API](#api)
  * [`RequestState(init?)`](#requeststateinit)
  * [`RequestState.start(req)`](#requeststatestartreq)
  * [`RequestState.resolve(req, data)`](#requeststateresolvereq-data)
  * [`RequestState.error(req, err)`](#requeststateerrorreq-err)
  * [`new RequestModel(init?)`](#new-requestmodelinit)
  * [`model.state`](#modelstate)
  * [`model.start()`](#modelstart)
  * [`model.resolve(data)`](#modelresolvedata)
  * [`model.error(err)`](#modelerrorerr)
  * [`when(sig, then)`](#whensig-then)
- [Modules](#modules)
  * [ESM](#esm)
  * [Common JS](#common-js)
  * [pre-built JS](#pre-built-js)

<!-- tocstop -->

</details>

## Install

```sh
npm i -S @substrate-system/state
```

## Example

### `RequestFor`

`RequestState` creates the initial request state, and `RequestFor`
describes its shape: `pending`, `data`, and `error`. Initial data may be
any value — `0`, `false`, and `''` are preserved, while omitted,
`undefined`, or `null` initial data becomes `null`.

```ts
import {
    type RequestFor,
    RequestState
} from '@substrate-system/state'

const myRequest = RequestState<string>()
// { data: null, error: null, pending: false }
```

### With Signals

A good combination is [@preact/signals](https://preactjs.com/guide/v11/signals)
plus this module. Wrap the state in a signal, then use `start`, `resolve`,
and `error` to drive the request lifecycle.

```ts
import { type Signal, signal } from '@preact/signals'
import {
    type RequestFor,
    RequestState
} from '@substrate-system/state'

const myRequest:Signal<RequestFor<string>> =
    signal(RequestState<string>())

RequestState.start(myRequest)
// { data: null, error: null, pending: true }

RequestState.resolve(myRequest, 'abc')
// { data: 'abc', error: null, pending: false }

RequestState.error(myRequest, new Error('ok'))
// { data: null, error: Error, pending: false }
```

`resolve` and `error` always end the request (`pending: false`). `start`
clears any previous error and keeps the current data.


### RequestModel

Can use the
[signals model pattern](https://preactjs.com/guide/v11/signals#models)
by importing `RequestModel` from `@substrate-system/state/model`.
Each model instance owns a single read-only `state` signal and exposes
`start`, `resolve`, and `error` actions.

```ts
import { RequestModel } from '@substrate-system/state/model'

const userRequest = new RequestModel<string>()

userRequest.start()
// userRequest.state.value -> { pending: true, data: null, error: null }

userRequest.resolve('abc')
// userRequest.state.value -> { pending: false, data: 'abc', error: null }

userRequest.error(new Error('oops'))
// userRequest.state.value -> { pending: false, data: null, error: Error }
```

The `state` signal is read-only; drive it with `start`, `resolve`, and
`error`. Two model instances are independent — changing one does not affect
the other. Initial data follows the same rules as `RequestState`: `0`,
`false`, and `''` are preserved, while omitted, `undefined`, or `null`
initial data becomes `null`.

## API

### `RequestState(init?)`

Create the initial state for a request. This returns a plain object, not
a signal.

```ts
function RequestState<T=any, E=Error> (init?:T):RequestFor<T, E>

type RequestFor<T, E=Error> = {
    pending:boolean;
    data:null|T;
    error:null|E
}
```

`init` is the initial `data`. Any value other than `undefined` or `null`
is kept, including `0`, `false`, and `''`. `pending` starts as `false` and
`error` starts as `null`.

```ts
import { RequestState } from '@substrate-system/state'

RequestState<string>()
// { pending: false, data: null, error: null }

RequestState(0)
// { pending: false, data: 0, error: null }
```

### `RequestState.start(req)`

Mark a request as in progress. Sets `pending` to `true` and clears
`error`. The current `data` is kept.

```ts
RequestState.start<T=any, E=HTTPError> (
    req:Signal<RequestFor<T, E>>
):void
```

`req` is a signal that holds request state. This function, like `resolve`
and `error`, assigns a new object to `req.value`, and `T` and `E` are
inferred from the signal.

```ts
const req = signal(RequestState<string>())

RequestState.start(req)
// req.value -> { pending: true, data: null, error: null }
```

### `RequestState.resolve(req, data)`

Record a successful result. Sets `data`, sets `pending` to `false`, and
clears `error`.

```ts
RequestState.resolve<T=any, E=HTTPError> (
    req:Signal<RequestFor<T, E>>,
    data:T
):void
```

```ts
RequestState.resolve(req, 'abc')
// req.value -> { pending: false, data: 'abc', error: null }
```

### `RequestState.error(req, err)`

Record a failed request. Sets `error`, sets `pending` to `false`, and
resets `data` to `null`.

```ts
RequestState.error<T=any, E=HTTPError> (
    req:Signal<RequestFor<T, E>>,
    err:E
):void
```

```ts
RequestState.error(req, new Error('oops'))
// req.value -> { pending: false, data: null, error: Error }
```

### `new RequestModel(init?)`

Create a request model. See
[the model docs](https://preactjs.com/guide/v11/signals#models).

```ts
import { RequestModel } from `@substrate-system/state/model`

new RequestModel<T=any, E=Error>(init?:T)
```

`init` is the initial `data`, with the same rules as
[`RequestState`](#requeststateinit). Each instance is independent.

```ts
import { RequestModel } from '@substrate-system/state/model'

const model = new RequestModel<string>()
// model.state.value -> { pending: false, data: null, error: null }
```

### `model.state`

The request state, as a read-only signal. Read `model.state.value`, or
subscribe to it like any other signal. Assigning to `model.state.value`
is a type error. Use the actions below to change it.

```ts
state:ReadonlySignal<RequestFor<T, E>>
```

### `model.start()`

Mark the request as in progress. Sets `pending` to `true` and clears
`error`. The current `data` is kept.

```ts
start ():void
```

```ts
model.start()
// model.state.value -> { pending: true, data: null, error: null }
```

### `model.resolve(data)`

Record a successful result. Sets `data`, sets `pending` to `false`, and
clears `error`.

```ts
resolve (data:T):void
```

```ts
model.resolve('abc')
// model.state.value -> { pending: false, data: 'abc', error: null }
```

### `model.error(err)`

Record a failed request. Sets `error`, sets `pending` to `false`, and
resets `data` to `null`.

```ts
error (err:E):void
```

```ts
model.error(new Error('oops'))
// model.state.value -> { pending: false, data: null, error: Error }
```

### `when(sig, then)`

Call `then` if the signal `sig` holds a truthy value. Import it from
`@substrate-system/state/util`.

```ts
function when (sig:Signal<any>, then:()=>any):void
```

The signal is checked at the moment `when` is called. If its value is
falsy at that moment, `when` returns without subscribing, and `then` is
never called. `then` may be async. If the signal changes to another truthy
value before `then` has settled, `then` is called again.

```ts
import { signal } from '@preact/signals'
import { when } from '@substrate-system/state/util'

const user = signal<null|{ name:string }>({ name: 'alice' })

when(user, () => {
    console.log('hello', user.value!.name)
})
// hello alice
```

## Modules

This exposes ESM and common JS via
[package.json `exports` field](https://nodejs.org/api/packages.html#exports).

### ESM
```js
import {
    type RequestFor,
    RequestState
} '@substrate-system/state'
```

### Common JS
```js
require('@substrate-system/state')
```

### pre-built JS

This package exposes minified JS files too. Copy them to a location that is
accessible to your web server, then link to them in HTML.

#### copy
```sh
cp ./node_modules/@substrate-system/state/dist/index.min.js ./public/state.min.js
```

#### HTML
```html
<script type="module" src="./state.min.js"></script>
```
