"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/Button";

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    isLoading?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const selectedFile = acceptedFiles[0];
            if (selectedFile.type === "application/pdf" ||
                selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
                setFile(selectedFile);
                setError(null);
                onFileSelect(selectedFile);
            } else {
                setError("Please upload a PDF or DOCX file.");
            }
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
        },
        maxFiles: 1,
        disabled: isLoading
    });

    const removeFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFile(null);
        setError(null);
    };

    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in">
            <div
                {...getRootProps()}
                className={cn(
                    "relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-12 text-center",
                    isDragActive ? "border-primary-blue bg-primary-blue/5 scale-[1.01]" : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700",
                    isLoading && "opacity-50 cursor-not-allowed",
                    file ? "border-solid border-primary-blue/50 bg-primary-blue/5" : ""
                )}
            >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center justify-center space-y-4">
                    {!file ? (
                        <>
                            <div className="p-4 rounded-full bg-zinc-50 dark:bg-zinc-900 group-hover:scale-110 transition-transform duration-300">
                                <Upload className="w-8 h-8 text-primary-blue" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-xl font-semibold">
                                    {isDragActive ? "Drop your research paper here" : "Upload your research paper"}
                                </p>
                                <p className="text-zinc-500 dark:text-zinc-400">
                                    Drag and drop your PDF or DOCX file, or click to browse
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center space-x-4 animate-slide-up">
                            <div className="p-3 rounded-xl bg-primary-blue/10">
                                <FileText className="w-10 h-10 text-primary-blue" />
                            </div>
                            <div className="text-left">
                                <p className="text-lg font-medium truncate max-w-[200px]">{file.name}</p>
                                <p className="text-sm text-zinc-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <button
                                onClick={removeFile}
                                className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-zinc-500" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {error && (
                <div className="mt-4 flex items-center space-x-2 text-red-500 animate-slide-up">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">{error}</span>
                </div>
            )}
        </div>
    );
};
