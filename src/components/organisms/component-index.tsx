import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PersianNumber } from "@/components/atoms/persian-number";
import { LabeledInput } from "@/components/molecules/labeled-input";

const rows = [
  { title: "دکمه", name: "Button", count: 6 },
  { title: "برچسب", name: "Badge", count: 4 },
];

// Show sample controls and bidirectional table content together.
export function ComponentIndex() {
  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>ورودی متن</CardTitle>
        </CardHeader>
        <CardContent>
          <LabeledInput
            label="نام نمایشی"
            placeholder="مثلاً سارا رضایی"
            autoComplete="off"
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>اجزای رابط</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>جزء</TableHead>
                <TableHead>شناسه</TableHead>
                <TableHead>گونه‌ها</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.name}>
                  <TableCell>{row.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      <bdi lang="en">{row.name}</bdi>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <PersianNumber value={row.count} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
