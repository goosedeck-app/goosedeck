# Contributing to Goosedeck

Thanks for helping. Goosedeck is made for families, so the bar is simple: it should be easy for a parent to use, safe for a child to touch, and keep the family's details at home.

## Ideas

Suggest ideas and vote for them on [goosedeck.app/ideas](https://goosedeck.app/ideas), or [open an idea](https://github.com/goosedeck-app/goosedeck/issues/new?template=idea.yml) here. A 👍 on an idea counts as a vote.

## Bugs

[Report a bug](https://github.com/goosedeck-app/goosedeck/issues/new?template=bug.yml) with what you did, what you expected and what happened. Security problems go to hello@goosedeck.app instead (see [SECURITY.md](SECURITY.md)).

## Code

1. Run the screens on a computer: `cd screens && npm install && npm start`, then open http://localhost:8088.
2. Keep changes small and focused, and match the style around them.
3. Words people see go through `screens/public/words.js`, with French, Spanish and Polish. `node tools/check-words.mjs` checks them.
4. Before you send a pull request, run the checks in [docs/RELEASING.md](docs/RELEASING.md) that apply to your change.
5. Don't add tracking, ads or accounts, or anything that sends family details off the display without the parent turning it on.

By sending a pull request you agree that your work is shared under the project's [AGPL-3.0 licence](LICENSE).

## Be kind

Everyone taking part agrees to the [code of conduct](CODE_OF_CONDUCT.md).
