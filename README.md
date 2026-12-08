# DTX

Deferred tax computations.

| Project | What it is |
|---|---|
| [`dtx-engine/`](dtx-engine) | TypeScript library: matches tax rate rules to data lines and computes the deferred tax report, the level related deferred lines, the tax computation and the tax proof. Input rows are validated first; rejected rows are reported with their reasons. |
| [`submodules/ts-shared/`](submodules/ts-shared) | Shared TS library (rules engine, operations on numbers with units) used by dtx-engine (git submodule). |

## Prerequisites

- Node.js 24 (see `.nvmrc`)

```bash
git clone --recursive <repository>
# or, in an existing clone:
git submodule update --init --recursive
```

Dependencies never run install scripts (`ignore-scripts=true` in each project's `.npmrc`).

## dtx-engine

```bash
cd submodules/ts-shared && npm ci --ignore-scripts && npm run build && cd -
cd dtx-engine
npm ci
npm run build         # dist/
npm test
npm run test:golden   # freeze gate: outputs identical to the reference in test/golden
```

```ts
import {validateAndCompute} from "@algonomia/dtx-engine";

const result = validateAndCompute({dtx_data, dtx_rule, dtx_tax_proof_params});
// result: tax_computation_ios, deferred_report_ios, level_related_deferred_lines_ios, tax_proof_ios,
//         rule_matches, and invalid_data (the rejected rows, each with its errors)
```

`DTXAlgoMain` computes on rows that are already validated; the zod schemas of the rows and of the
parameters are exported too.

## License

[AGPL-3.0-only](LICENSE).
