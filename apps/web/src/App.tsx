import { MacDemoDataConsole } from './MacDemoDataConsole';

export interface AppProps {
  /** Injected by the future OIDC session provider; the console never persists tokens. */
  accessToken?: string;
}

export function App({ accessToken }: AppProps) {
  return <MacDemoDataConsole accessToken={accessToken} />;
}
