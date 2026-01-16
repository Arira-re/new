// ただ Context オブジェクトを定義して export するだけのファイル（非コンポーネント）
import { createContext } from "react";

const AuthContext = createContext(undefined);

export default AuthContext;