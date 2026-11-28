# J2 Template Previewer

ローカルで試すには Node.js 24 を使い、`npm ci --ignore-scripts` と `npm run build`
を実行して `dist/index.html` を開きます。`npm test` は同じ配信ファイルを作ってから、
同梱したNunjucksでテンプレートを描画します。

GitHub Pagesにも同じ `dist/` を配信します。Nunjucksの更新はDependabotが
`package.json` と `package-lock.json` に提案します。
