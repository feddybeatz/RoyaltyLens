import { Download } from 'lucide-react';
import { Button } from './ui/button';

export function SampleCSVDownload() {
  const generateSampleCSV = () => {
    const csvContent = `platform,track,artist,country,streams,earnings,date
Spotify,Summer Nights,John Doe,United States,15420,123.45,2024-01
Apple Music,Summer Nights,John Doe,United Kingdom,8750,87.50,2024-01
YouTube Music,Summer Nights,John Doe,Germany,5230,26.15,2024-01
Spotify,Midnight Dreams,John Doe,United States,12340,98.72,2024-01
Apple Music,Midnight Dreams,John Doe,Canada,4560,45.60,2024-01
Spotify,Electric Soul,John Doe,United States,9870,78.96,2024-01
Apple Music,Electric Soul,John Doe,Australia,3210,32.10,2024-01
Amazon Music,Summer Nights,John Doe,United States,2450,24.50,2024-01
Deezer,Summer Nights,John Doe,France,1890,18.90,2024-01
Spotify,City Lights,John Doe,United States,6780,54.24,2024-01`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample-royalty-statement.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={generateSampleCSV}
      className="gap-2"
    >
      <Download className="size-4" />
      Download Sample CSV
    </Button>
  );
}
