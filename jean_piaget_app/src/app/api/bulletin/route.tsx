import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import BulletinPDF from "@/components/BulletinPDF";
import { getBulletinData } from "@/app/dashboard/actions/bulletin";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse("Non authentifié", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    const termId = searchParams.get("termId");

    if (!studentId || !termId) {
      return new NextResponse("Paramètres manquants", { status: 400 });
    }

    // Récupérer les données via la fonction métier (qui intègre déjà les vérifications de sécurité)
    const data = await getBulletinData(studentId, termId);

    // Rendu du PDF côté serveur (pas de surcharge du navigateur)
    const stream = await renderToStream(<BulletinPDF data={data} />);
    
    // Convert Node Readable stream to Web ReadableStream
    const readableStream = new ReadableStream({
      start(controller) {
        stream.on('data', (chunk) => controller.enqueue(chunk));
        stream.on('end', () => controller.close());
        stream.on('error', (err) => controller.error(err));
      }
    });

    const safeName = data.header.studentName.replace(/\s+/g, '_');
    
    return new NextResponse(readableStream as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Bulletin_${safeName}.pdf"`,
      },
    });

  } catch (error: any) {
    console.error("Erreur API Bulletin:", error);
    return new NextResponse(error.message || "Erreur serveur", { status: 500 });
  }
}
