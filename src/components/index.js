export { default as Header } from './Header';
export { default as Footer } from './Footer';
// export { default as AuthHeader } from './AuthHeader';

/*
# やらないといけないこと
コンポーネントの追加をした場合、importを追記してください。
例: import NewComponent from './components/NewComponent';
# 説明
このコードは、componentsの中に配置されているコンポーネントの呼び出しをまとめたものです。
これにより、他のファイルからこれらのコンポーネントを一括もしくは個別にインポートしやすくなります。
例えば、他のファイルでHeaderコンポーネントを使用したい場合、以下のようにインポートできます。
import { Header } from './components';
同様に、FooterやAuthHeaderも同じ方法でインポートできます。
import { Footer, AuthHeader } from './components';
このように、コンポーネントの管理と利用が簡単になるため、コードの可読性と保守性が向上します。
*/