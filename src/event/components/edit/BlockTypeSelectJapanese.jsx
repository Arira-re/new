import React, { useEffect } from "react";
import { BlockTypeSelect } from "@mdxeditor/editor";

export default function BlockTypeSelectJapanese() {
    useEffect(() => {
        // 簡易翻訳マップ(これほかにも流用できそう)
        const translations = {
            Paragraph: "テキスト",
            "Heading 1": "見出し 1",
            "Heading 2": "見出し 2",
            "Heading 3": "見出し 3",
            "Heading 4": "見出し 4",
            "Heading 5": "見出し 5",
            "Heading 6": "見出し 6",
            Quote: "引用",
            "Code Block": "コードブロック",
            "Bulleted List": "箇条書き",
            "Numbered List": "番号付きリスト",
            // ライブラリが別の語を使っている場合はここに追加
            Normal: "標準",
        };

        // テキストノードを走査して置換するヘルパー
        const replaceTexts = (root = document.body) => {
            // テキストノードだけを列挙してチェックする（英語の完全一致で置換）
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
            const nodesToUpdate = [];
            while (walker.nextNode()) {
                const node = walker.currentNode;
                const text = node.nodeValue && node.nodeValue.trim();
                if (!text) continue;
                // マップに完全一致する場合のみ置換（部分一致だと誤置換の可能性があるため）
                if (translations[text]) {
                    nodesToUpdate.push({ node, newText: translations[text] });
                }
            }
            nodesToUpdate.forEach(({ node, newText }) => {
                // node はテキストノードなので、親要素のテキストを安全に置き換える
                node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), newText);
            });
        };

        // 最初に一度実行
        replaceTexts();

        // MutationObserver でエディタの DOM 変化を監視して、ドロップダウン表示時などにも対応
        const observer = new MutationObserver(() => {
            // 変更ごとに差し替えを試みる（パフォーマンス上問題があれば監視対象を絞る）
            replaceTexts();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
        });

        // 解除
        return () => observer.disconnect();
    }, []);

    // 実際の UI は既存の BlockTypeSelect をそのままレンダリングする（見た目を差し替えるのみ）
    return <BlockTypeSelect />;
}
