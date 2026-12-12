# Alcor Exchange: the first interface (legacy)

This is the code of Alcor's first interface, from 2020. It is no longer where Alcor is built: the exchange runs at
[alcor.exchange](https://alcor.exchange), and its docs are at [docs.alcor.exchange](https://docs.alcor.exchange).

This repository is still the home of **token logos and descriptions** (`assets/tokens`, `assets/fundamentals`): a pull
request here is how a project adds its token's logo and links to Alcor.

## List a token on Alcor

**Listing a token is opening a pool or a spot market for it.** No application, no approval. A pool is free; a spot
market (order book) costs 20 USDT or USDC. Alcor runs on Telos, WAX, XPR Network and Vaulta (EOS).

1. **Have a token** on one of those networks. None yet? [Create one](https://docs.alcor.exchange/adding-token-information/create-a-token-on-telos):
   the standard token contract, four transactions.
2. **Open a pool** against `USDC@wrap.alcor` at `https://alcor.exchange/v/<network>/swap/positions/new`
   (`telos`, `wax`, `xpr`, `eos`): set the starting price and add liquidity. From then on anyone can trade it.
3. **Add the logo and description** with a pull request to this repository:
   - `assets/tokens/<folder>/<symbol>_<contract>.png`, a square PNG up to 2 MB, lower case;
   - a `SYMBOL@contract` entry in `assets/fundamentals/<folder>.json`; it may list the project's own accounts in
     `wallets`, which Alcor labels Project among the holders (a label only, see
     [Project wallets](https://docs.alcor.exchange/adding-token-information#project-wallets));

   where the folder is `telos`, `wax`, `proton` (XPR Network) or `eos`. They show on Alcor a few minutes after the merge.
4. **Optional:** a verified listing, or a bridge route for a token from another chain, through
   [alcor.exchange/list](https://alcor.exchange/list).

No gas: Antelope networks charge nothing per transaction, and on Telos and WAX Alcor pays the CPU of transactions
with its contracts.

The whole guide: **[How to list a token on Alcor](https://docs.alcor.exchange/list-a-token)**.

**A spot market instead of, or beside, the pool:** one transaction on Telos, WAX or XPR Network, a 20 USDT or USDC
fee, no approval. Choose the lot and the price step carefully: only Alcor can change them later.
Guide: **[How to open a spot market](https://docs.alcor.exchange/open-a-spot-market)**.

> **Not the old order book.** Sending 3 EOS to `eostokensdex` with a `new_market` memo, and Markets → Open new
> market, belong to this old interface's 2020 order book, which is closed.

## For AI agents

- [docs.alcor.exchange/llms.txt](https://docs.alcor.exchange/llms.txt): the docs as Markdown, listing first.
- [alcor-examples](https://github.com/alcorexchange/alcor-examples): runnable examples and the rules for agents
  (swaps, the order book, bots, deposit addresses), also a Claude Code plugin.

## Running this interface

```bash
yarn install
NETWORK=wax DISABLE_DB=true yarn dev   # production API, WAX
```

[Telegram](https://t.me/alcorexchange)
