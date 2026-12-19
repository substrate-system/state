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

> **Breaking change:** `RequestState.set` was renamed to
> `RequestState.resolve`. There is no `set` alias — update any calls to
> `set` to use `resolve`.

### RequestModel

For a self-contained request state you can instantiate and reuse, import
`RequestModel` from `@substrate-system/state/model`. Each model instance
owns a single read-only `state` signal and exposes `start`, `resolve`, and
`error` actions.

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
