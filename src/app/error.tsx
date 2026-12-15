"use client"

import { Button } from "@/components/ui/button"

export default function PageError({ reset }: { reset: () => void }) {
    return (
        <div role="alert" className="glass mx-auto my-16 max-w-md rounded-2xl p-6">
            <h1 className="text-xl font-semibold">Couldn’t load this page</h1>
            <p className="my-4">Please try again to see your latest records.</p>
            <Button onClick={reset}>Try again</Button>
        </div>
    )
}
