const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

function createSamplePdf(year, passRate, total, gpa5) {
  const content = `BT
/F1 18 Tf
50 730 Td
(Kalibazar Secondary School - EIIN: 105699) Tj
/F1 14 Tf
0 -30 Td
(Board of Intermediate and Secondary Education, Cumilla) Tj
0 -25 Td
(Official SSC Examination Result Sheet - Year ${year}) Tj
/F1 12 Tf
0 -35 Td
(Total Examinees: ${total}   |   Passed: ${Math.round(total * parseFloat(passRate) / 100)}   |   GPA 5.00: ${gpa5}   |   Pass Rate: ${passRate}) Tj
0 -30 Td
(Summary of Results:) Tj
0 -20 Td
(Science Group: 100% Passed  |  Humanities Group: 96.5% Passed  |  Business Studies: 98% Passed) Tj
0 -30 Td
(Certified that the above result statement is authentic and published officially.) Tj
0 -50 Td
(Headmaster: Md. Abul Bashar                              Chairman, Managing Committee) Tj
ET`;

  const streamLength = Buffer.byteLength(content, 'utf8');

  const pdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length ${streamLength} >>
stream
${content}
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000300 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
400
%%EOF
`;

  const filePath = path.join(uploadDir, `ssc_result_${year}.pdf`);
  fs.writeFileSync(filePath, pdf);
  console.log('Created:', filePath);
}

createSamplePdf('2026', '98.48%', 198, 52);
createSamplePdf('2025', '97.84%', 185, 46);
createSamplePdf('2024', '97.72%', 176, 39);
createSamplePdf('2023', '97.62%', 168, 35);
createSamplePdf('2022', '96.88%', 160, 31);
