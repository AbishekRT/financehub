import { Construction } from "lucide-react";

const ComingSoon = ({ title = "This Feature" }: { title?: string }) => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="text-center space-y-4">
      <Construction className="mx-auto h-16 w-16 text-muted-foreground/50" />
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="text-muted-foreground">Coming soon — this section is under development.</p>
    </div>
  </div>
);

export default ComingSoon;
