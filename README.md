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
