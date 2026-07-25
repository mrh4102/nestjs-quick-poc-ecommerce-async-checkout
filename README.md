## Problem

- Design an ecommerce system that can handle *100,000,000 daily checkouts*
- To simplify the system, only 1 type of product will be sold with limited quantity
- Each user may only purchase 1 product unit
- There should be strictly no overselling of available stocks
- Assume there will be peak traffic that is 20x the average traffic

## Estimate

- Average requests per second: `100,000,000 / 86,400 = 1,157.40RPS`
- Peak traffic: `1,157.40 * 20 = 23,148.14RPS`

## Architecture

<img width="531" height="686" alt="ecommerce-poc" src="https://github.com/user-attachments/assets/444d68cc-51e6-40b1-b79b-e519a6ebfa49" />

## Description

A quick PoC for Ecommerce async checkout created using the [Nest.js](https://github.com/nestjs/nest) framework in TypeScript mode. Includes TypeORM+PostgreSQL, cache manager using Redis, message queues using RabbitMQ, unit testing, and e2e testing using jest and supertest.

## Installation

```bash
$ npm install
```

## Running the app

```bash
# build
$ npm run build

# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Test

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
