"use client";

import { Printer } from "lucide-react";

import styles from "@/styles/pages/marketing/marketing.module.scss";

export function PrintButton() {
  return (
    <button
      type="button"
      className={styles.btnPrimary}
      onClick={() => window.print()}
    >
      <Printer size={20} aria-hidden />
      Print this checklist
    </button>
  );
}
