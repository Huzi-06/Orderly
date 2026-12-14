# Orderly

Orderly is a small storefront for everyday desk essentials. Customers can browse products, manage a cart, place an order, and see its status update. The frontend uses React and Vite and connects to an order API.

## Run locally

Install dependencies:

```sh
npm install
```

Create a `.env.local` file in the project root with the base URL of your order API (without a trailing slash):

```env
VITE_API_URL=https://your-api.example.com
```

Start the development server:

```sh
npm run dev
```

Open the local URL printed by Vite. Browsing and cart changes work in the frontend; placing an order requires the API URL.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

The frontend sends `POST /orders` to place an order and polls `GET /orders/{orderID}` for its status.

## AWS integration

The included Python test scripts target an Amazon API Gateway endpoint in `us-east-1` with a `/prod` stage. To connect the storefront to that API, set `VITE_API_URL` to the API Gateway stage URL. The frontend sends order requests directly from the browser, so the API must allow requests from the frontend's origin.

This repository contains the frontend and API test scripts; it does not contain the AWS backend or deployment configuration. `VITE_API_URL` is included in the browser build, so it should contain an API URL, not a secret.
