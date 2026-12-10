// Copyright (c) 2026 Cloudflare, Inc.
// Licensed under the Apache 2.0 license found in the LICENSE file or at:
//     https://opensource.org/licenses/Apache-2.0

import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useUIStore } from "~/hooks/useUIStore";

interface EmailPanelHeaderProps {
  subject: string;
  messageCount: number;
  showThreadCount: boolean;
}

export default function EmailPanelHeader({
  subject,
  messageCount,
  showThreadCount,
}: EmailPanelHeaderProps) {
  const closePanel = useUIStore((state) => state.closePanel);
  return (
    <div className="shrink-0 border-b border-[#edf0f4] bg-white px-4 py-4 sm:px-5 md:px-7 md:py-5">
      <div className="flex min-w-0 items-start gap-2">
        <button type="button" onClick={closePanel} aria-label="Back to email list" className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#64746a] transition-colors hover:bg-[#f1f6f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86a995] [@media(hover:hover)]:hidden">
          <ArrowLeftIcon size={19} />
        </button>
        <div className="min-w-0 flex-1">
      <h2 className="break-words text-[17px] font-semibold leading-snug tracking-[-0.025em] text-[#202b3c] sm:text-[19px]">
        {subject || "(no subject)"}
      </h2>
      {showThreadCount && (
        <span className="mt-1.5 block text-[11px] text-[#929bad]">
          {messageCount} messages in this conversation
        </span>
      )}
        </div>
      </div>
    </div>
  );
}
