import Link from "next/link";
import { useRouter } from "next/router";
import styles from "@/styles/Layout.module.css";

export const Sidebar = () => {
  const router = useRouter();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊", href: "/" },
    { id: "wrap", label: "Wrap ETH", icon: "🔁", href: "/wrap" },
    { id: "trading", label: "Trading", icon: "💹", disabled: true },
    { id: "portfolio", label: "Portfolio", icon: "💼", disabled: true },
    { id: "history", label: "History", icon: "📜", disabled: true },
    { id: "settings", label: "Settings", icon: "⚙️", disabled: true }
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>🤖</div>
        <div className={styles.logoText}>
          <div className={styles.logoTitle}>AI Trader</div>
          <div className={styles.logoSubtitle}>MVP</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          item.href ? (
            <Link
              key={item.id}
              href={item.href}
              className={`${styles.navItem} ${router.pathname === item.href ? styles.navItemActive : ""}`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          ) : (
            <button key={item.id} className={styles.navItem} disabled>
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </button>
          )
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        <div className={styles.footerItem}>
          <span className={styles.footerIcon}>📚</span>
          <span className={styles.footerLabel}>Documentation</span>
        </div>
        <div className={styles.footerItem}>
          <span className={styles.footerIcon}>💬</span>
          <span className={styles.footerLabel}>Support</span>
        </div>
      </div>
    </aside>
  );
};
