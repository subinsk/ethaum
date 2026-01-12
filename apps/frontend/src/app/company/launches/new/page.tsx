"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { PageShell } from "@/components/layout/PageShell"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { createLaunch } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { X } from "lucide-react"

const schema = z.object({
    title: z.string().min(3, "Title too short"),
    tagline: z.string().min(5, "Tagline too short"),
    description: z.string().min(20, "Description too short"),
})

export default function NewLaunchPage() {
    const router = useRouter()
    const { token } = useAuth()
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    // Tags state
    const [tags, setTags] = useState<string[]>([])
    const [tagInput, setTagInput] = useState("")

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(schema)
    })

    const addTag = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault()
            const val = tagInput.trim()
            if (val && !tags.includes(val)) {
                setTags([...tags, val])
                setTagInput("")
            }
        }
    }

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(t => t !== tagToRemove))
    }

    const onSubmit = async (data: any) => {
        if (!token) return
        setLoading(true)
        setError("")

        try {
            await createLaunch({
                ...data,
                tags
            }, token)
            router.push("/company/launches/new") // Or dashboard? Probably just refresh or go to list
            // For now, let's redirect to dashboard if it existed, or back to home
            alert("Launch Created!")
            router.push("/launches")
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <PageShell>
            <div className="max-w-2xl mx-auto py-10">
                <Card>
                    <CardHeader>
                        <CardTitle>Create New Launch</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <div className="bg-destructive/10 text-destructive p-3 rounded-md mb-4 text-sm">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Product Title</label>
                                <input
                                    {...register("title")}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                                    placeholder="e.g. Acme Analytics Pro"
                                />
                                {errors.title && <p className="text-red-500 text-xs mt-1">{(errors.title as any).message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Tagline</label>
                                <input
                                    {...register("tagline")}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                                    placeholder="The fastest way to visualize data."
                                />
                                {errors.tagline && <p className="text-red-500 text-xs mt-1">{(errors.tagline as any).message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Tags</label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {tags.map(tag => (
                                        <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-indigo-800">
                                            {tag}
                                            <button type="button" onClick={() => removeTag(tag)} className="hover:text-indigo-900"><X size={12} /></button>
                                        </span>
                                    ))}
                                </div>
                                <input
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={addTag}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                                    placeholder="Type a tag and press Enter (e.g. AI, SaaS)"
                                />
                                <p className="text-muted-foreground text-xs mt-1">Press Enter to add.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-card-foreground mb-1">Description</label>
                                <textarea
                                    {...register("description")}
                                    rows={4}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                                    placeholder="Detailed description of your product..."
                                />
                                {errors.description && <p className="text-red-500 text-xs mt-1">{(errors.description as any).message}</p>}
                            </div>

                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Creating..." : "Create Launch"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </PageShell>
    )
}
