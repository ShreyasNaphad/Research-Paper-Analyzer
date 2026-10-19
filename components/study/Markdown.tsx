import ReactMarkdown from "react-markdown";

/** Small styled markdown renderer (the project has no typography plugin). */
export function Markdown({ children }: { children: string }) {
    return (
        <div className="space-y-3 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            <ReactMarkdown
                components={{
                    p: (props) => <p {...props} />,
                    strong: (props) => <strong className="font-semibold text-zinc-900 dark:text-white" {...props} />,
                    ul: (props) => <ul className="list-disc space-y-1 pl-5" {...props} />,
                    ol: (props) => <ol className="list-decimal space-y-1 pl-5" {...props} />,
                    code: (props) => <code className="rounded bg-zinc-100 px-1 py-0.5 text-[13px] dark:bg-zinc-800" {...props} />,
                }}
            >
                {children}
            </ReactMarkdown>
        </div>
    );
}
