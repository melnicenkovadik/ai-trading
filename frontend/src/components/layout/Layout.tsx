import { ReactNode } from "react";
import styles from "@/styles/Layout.module.css";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

type LayoutProps = {
  children: ReactNode;
  walletAddress: string;
  chainId: number | null;
  isCorrectNetwork: boolean;
  vaultAddress: string;
  onConnect: () => void;
  onSwitchNetwork: () => void;
};

export const Layout = ({
  children,
  walletAddress,
  chainId,
  isCorrectNetwork,
  vaultAddress,
  onConnect,
  onSwitchNetwork
}: LayoutProps) => {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.main}>
        <Header
          walletAddress={walletAddress}
          chainId={chainId}
          isCorrectNetwork={isCorrectNetwork}
          vaultAddress={vaultAddress}
          onConnect={onConnect}
          onSwitchNetwork={onSwitchNetwork}
        />
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
};
