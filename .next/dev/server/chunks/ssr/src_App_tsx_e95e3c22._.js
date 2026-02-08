module.exports = [
"[project]/src/App.tsx [app-ssr] (ecmascript, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.all([
  "server/chunks/ssr/src_04b8dbfe._.js",
  "server/chunks/ssr/node_modules_45ef61c1._.js"
].map((chunk) => __turbopack_context__.l(chunk))).then(() => {
        return parentImport("[project]/src/App.tsx [app-ssr] (ecmascript)");
    });
});
}),
];