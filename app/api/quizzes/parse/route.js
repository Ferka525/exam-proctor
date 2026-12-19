import { parseQuizFile } from '@/lib/parser';

export async function POST(request) {
  const formData = await request.formData();
  const file = formData.get('file');

  if (!file) {
    return Response.json({ error: 'No file uploaded.' }, { status: 400 });
  }

  const allowedExtensions = ['.pdf', '.docx'];
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    return Response.json(
      { error: `Unsupported file type "${ext}". Only .pdf and .docx are supported.` },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await parseQuizFile({ buffer, filename: file.name });
    return Response.json({
      questions: parsed.questions,
      errors: parsed.errors,
      sourceFilename: file.name,
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
