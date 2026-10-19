"use client";

import React, { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { UploadCloud, FileText, ScanText, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export const MAX_FILE_MB = 50;

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback(
        (accepted: File[], rejected: FileRejection[]) => {
            if (rejected.length) {
                const code = rejected[0].errors[0]?.code;
                setError(
                    code === "file-too-large"
                        ? `That file is over ${MAX_FILE_MB} MB. Try a smaller copy of the paper.`
                        : "Please upload a PDF, Word (.docx) or text file."
                );
                return;
            }
            if (accepted[0]) {
                setError(null);
                onFileSelect(accepted[0]);
            }
        },
        [onFileSelect]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "application/pdf": [".pdf"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
            "text/plain": [".txt", ".md"],
        },
        maxFiles: 1,
        maxSize: MAX_FILE_MB * 1024 * 1024,
        disabled,
    });

    return (
        <div className="w-full">
            <div
                {...getRootProps()}
                className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed bg-white p-10 text-center transition-all duration-300 md:p-14 dark:bg-zinc-900",
                    isDragActive
                        ? "scale-[1.01] border-primary-blue bg-primary-blue/5"
                        : "border-zinc-300 hover:border-primary-blue/60 hover:shadow-xl hover:shadow-primary-blue/5 dark:border-zinc-700",
                    disabled && "pointer-events-none opacity-50"
                )}
            >
                <input {...getInputProps()} />
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-blue to-accent-purple text-white shadow-lg shadow-primary-blue/30 transition-transform duration-300 group-hover:-translate-y-1">
                    <UploadCloud className="h-8 w-8" />
                </div>
                <p className="text-xl font-bold">{isDragActive ? "Drop it here" : "Drop your research paper here"}</p>
                <p className="mt-1 text-zinc-500">
                    or <span className="font-semibold text-primary-blue underline-offset-4 group-hover:underline">browse your files</span>
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-zinc-500">
                    <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">
                        <FileText className="h-3 w-3" /> PDF, DOCX, TXT · up to {MAX_FILE_MB} MB
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">
                        <ScanText className="h-3 w-3" /> Scanned PDFs supported
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">
                        <Lock className="h-3 w-3" /> Password-protected PDFs
                    </span>
                </div>
            </div>
            {error && <p className="mt-3 text-center text-sm font-medium text-rose-600">{error}</p>}
        </div>
    );
};
