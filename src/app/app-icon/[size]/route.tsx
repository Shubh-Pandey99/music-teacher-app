import { ImageResponse } from "next/og"

export async function GET(_: Request, { params }: { params: Promise<{ size: string }> }) {
    const size = (await params).size === "192" ? 192 : 512
    return new ImageResponse(<div style={{
        display: "flex", background: "#304b42", color: "white", width: "100%", height: "100%",
        alignItems: "center", justifyContent: "center", fontSize: size / 2, fontWeight: 700,
    }}>TP</div>, { width: size, height: size })
}
