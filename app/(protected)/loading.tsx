import { Spinner } from "@/ui/components/spinner";

export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Spinner className="size-8" />
    </div>
  );
}
