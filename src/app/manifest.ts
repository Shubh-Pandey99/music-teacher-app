import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "TeacherPro", short_name: "TeacherPro", start_url: "/attendance",
        display: "standalone", background_color: "#f7f8f6", theme_color: "#304b42",
        icons: [192,512].map(size => ({ src: "/app-icon/" + size, type: "image/png", sizes: size + "x" + size })),
    }
}
