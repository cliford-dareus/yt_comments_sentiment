import getAllChats from "./_actions/get-all-chats";
import ChatItemsWrapper from "./_component/chat-item-wrapper";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import CreateProjectDialog from "../dashboard/_components/create-project-dialog";

type Props = {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
};

const Chat = async ({ searchParams }: Props) => {
  const user = await getUser();
  if (!user) return redirect("/auth");

  const { page, per_page, sort } = searchParams ?? {};

  const limit = typeof per_page === "string" ? parseInt(per_page) : 8;
  const offset = typeof page === "string" ? (parseInt(page) - 1) * limit : 0;

  const [chats, len] = await getAllChats({
    offset,
    limit,
    sort,
    userId: user.id,
  });

  const pageCount = Math.ceil(((len as number) || 0) / limit);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-semibold tracking-tight text-slate-900">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Video analyses you&apos;ve run — open one to chat, triage replies,
            or inspect themes.
          </p>
        </div>
        <CreateProjectDialog />
      </div>

      <ChatItemsWrapper
        chats={
          chats as {
            id: string;
            fileId: string;
            fileName: string;
            userId: string;
          }[]
        }
        pageCount={pageCount}
      />
    </div>
  );
};

export default Chat;
