import { Header } from '../../components/header';
import { Pager, Sidebar } from '../../components/sidebar';

export default function DocsLayout({ children }) {
  return (
    <div className="docs">
      <Header />
      <div className="layout">
        <Sidebar />
        <main id="main">
          {children}
          <Pager />
        </main>
      </div>
    </div>
  );
}
