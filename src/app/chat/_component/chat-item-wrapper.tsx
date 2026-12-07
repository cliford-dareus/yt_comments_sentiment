"use client";

import { deleteChat } from "@/app/actions";
import Pagination from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, MessageSquareText, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

type ChatsProps = {
  chats: { id: string; fileId: string; fileName: string; userId: string }[];
  pageCount: number;
};

function cleanTitle(fileName: string | null) {
  if (!fileName) return "Untitled project";
  return (
    fileName
      .replace(/^csv-files\//, "")
      .replace(/_\d+\.csv$/i, "")
      .replace(/\.csv$/i, "") || "Untitled project"
  );
}

const ChatItemsWrapper = ({ chats, pageCount }: ChatsProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = searchParams.get("page") ?? "1";
  const per_page = searchParams.get("per_page") ?? "8";
  const sort = searchParams.get("sort") ?? "";

  const [isPending, startTransition] = useTransition();

  const createQueryString = useCallback(
    (params: Record<string, string | number | null>) => {
      const newSearchParams = new URLSearchParams(searchParams?.toString());

      for (const [key, value] of Object.entries(params)) {
        if (value === null) {
          newSearchParams.delete(key);
        } else {
          newSearchParams.set(key, String(value));
        }
      }
      return newSearchParams.toString();
    },
    [searchParams],
  );

  if (!chats.length) {
    return (
      <div className="rounded-[22px] border border-dashed border-slate-200 bg-white px-6 py-16 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <p className="text-sm font-medium text-slate-800">No projects yet.</p>
        <p className="mt-1 text-xs text-slate-500">
          Analyze a YouTube video to start chatting with your comments.
        </p>
        <Button
          asChild
          className="mt-5 h-9 rounded-full bg-[#7C5CFC] px-5 text-xs font-medium text-white hover:bg-[#6B4AE8]"
        >
          <Link href="/dashboard">Go to Overview</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {chats.map((chat) => (
          <div
            key={chat.id}
            className="flex min-h-[164px] flex-col justify-between rounded-[22px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 transition hover:ring-slate-300"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F5F9] text-[#7C5CFC]">
                <MessageSquareText className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <button
                type="button"
                aria-label="Delete project"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                onClick={async () => {
                  await deleteChat(chat.id);
                  router.refresh();
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4">
              <p className="line-clamp-2 text-[15px] font-semibold text-slate-900">
                {cleanTitle(chat.fileName)}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <Link
                href={`/chat/${chat.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C5CFC] hover:underline"
              >
                Open workspace
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="mt-8">
          <Pagination
            page={page}
            per_page={per_page}
            sort={sort}
            pageCount={pageCount}
            pathname={pathname}
            createQueryString={createQueryString}
            router={router}
            isPending={isPending}
            startTransition={startTransition}
          />
        </div>
      )}
    </div>
  );
};

export default ChatItemsWrapper;
