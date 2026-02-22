import { useState } from 'react';
import Papa from 'papaparse';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { FileUpload } from './components/FileUpload';
import { MonthlyAnalytics, RoyaltyData } from './components/MonthlyAnalytics';
import { YearlyAnalytics } from './components/YearlyAnalytics';
import { SampleCSVDownload } from './components/SampleCSVDownload';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { Toaster } from './components/ui/toaster-simple';
import { Music, BarChart3, FileText, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function App() {
  const [monthlyFiles, setMonthlyFiles] = useState<File[]>([]);
  const [yearlyFiles, setYearlyFiles] = useState<File[]>([]);
  const [monthlyData, setMonthlyData] = useState<RoyaltyData[]>([]);
  const [yearlyData, setYearlyData] = useState<RoyaltyData[]>([]);
  const [monthNames, setMonthNames] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const parseCSV = (file: File, monthLabel?: string): Promise<RoyaltyData[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const parsedData: RoyaltyData[] = results.data.map((row: any) => ({
              date: monthLabel || row.date || row.Date || row.period || row.Period || 'Unknown',
              platform: row.platform || row.Platform || row.store || row.Store || row.service || row.Service || 'Unknown',
              track: row.track || row.Track || row.song || row.Song || row.title || row.Title || 'Unknown Track',
              artist: row.artist || row.Artist || row.performer || row.Performer || 'Unknown Artist',
              country: row.country || row.Country || row.territory || row.Territory || row.region || row.Region || 'Unknown',
              streams: parseFloat(row.streams || row.Streams || row.plays || row.Plays || row.units || row.Units || '0'),
              earnings: parseFloat(row.earnings || row.Earnings || row.royalty || row.Royalty || row.revenue || row.Revenue || row.amount || row.Amount || '0'),
            }));
            resolve(parsedData);
          } catch (error) {
            reject(error);
          }
        },
        error: (error) => {
          reject(error);
        },
      });
    });
  };

  const handleMonthlyAnalyze = async () => {
    if (monthlyFiles.length === 0) {
      toast.error('Please upload a CSV file first');
      return;
    }

    setIsAnalyzing(true);
    try {
      const data = await parseCSV(monthlyFiles[0]);
      setMonthlyData(data);
      toast.success('Monthly analysis complete!');
    } catch (error) {
      toast.error('Error parsing CSV file. Please check the format.');
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleYearlyAnalyze = async () => {
    if (yearlyFiles.length === 0) {
      toast.error('Please upload CSV files first');
      return;
    }

    if (yearlyFiles.length > 12) {
      toast.error('Maximum 12 files allowed (one per month)');
      return;
    }

    setIsAnalyzing(true);
    try {
      const monthLabels = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];

      const allData: RoyaltyData[] = [];
      const usedMonths: string[] = [];

      for (let i = 0; i < yearlyFiles.length; i++) {
        const monthLabel = monthLabels[i] || `Month ${i + 1}`;
        usedMonths.push(monthLabel);
        const data = await parseCSV(yearlyFiles[i], monthLabel);
        allData.push(...data);
      }

      setYearlyData(allData);
      setMonthNames(usedMonths);
      toast.success(`Yearly analysis complete! Analyzed ${yearlyFiles.length} months.`);
    } catch (error) {
      toast.error('Error parsing CSV files. Please check the format.');
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMonthlyFilesSelect = (files: File[]) => {
    if (files.length > 1) {
      toast.error('Please upload only one file for monthly analysis');
      return;
    }
    setMonthlyFiles(files);
    setMonthlyData([]);
  };

  const handleYearlyFilesSelect = (files: File[]) => {
    const csvFiles = files.filter(f => f.name.endsWith('.csv'));
    
    if (csvFiles.length > 12) {
      toast.error('Maximum 12 files allowed');
      return;
    }

    const newFiles = [...yearlyFiles, ...csvFiles].slice(0, 12);
    setYearlyFiles(newFiles);
    setYearlyData([]);
  };

  const removeMonthlyFile = () => {
    setMonthlyFiles([]);
    setMonthlyData([]);
  };

  const removeYearlyFile = (index: number) => {
    const newFiles = yearlyFiles.filter((_, i) => i !== index);
    setYearlyFiles(newFiles);
    setYearlyData([]);
  };

  const resetMonthly = () => {
    setMonthlyFiles([]);
    setMonthlyData([]);
  };

  const resetYearly = () => {
    setYearlyFiles([]);
    setYearlyData([]);
    setMonthNames([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Toaster />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Music className="size-10 text-purple-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Royalty Statement Calculator
            </h1>
          </div>
          <p className="text-gray-600">
            Upload your music distributor CSV files and analyze your earnings
          </p>
        </div>

        {/* Info Card */}
        <Card className="p-4 mb-6 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-900 flex-1">
              <p className="font-semibold mb-1">CSV Format Guide</p>
              <p>
                Your CSV should include columns like: platform/store, track/song, country/territory, 
                streams/plays, earnings/royalty. The calculator will automatically detect common column names.
              </p>
            </div>
            <SampleCSVDownload />
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="monthly" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="monthly" className="flex items-center gap-2">
              <FileText className="size-4" />
              Single Month
            </TabsTrigger>
            <TabsTrigger value="yearly" className="flex items-center gap-2">
              <BarChart3 className="size-4" />
              Yearly Analysis
            </TabsTrigger>
          </TabsList>

          {/* Monthly Analysis Tab */}
          <TabsContent value="monthly" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Upload Monthly Statement</h2>
              <FileUpload
                onFilesSelect={handleMonthlyFilesSelect}
                multiple={false}
                selectedFiles={monthlyFiles}
                onRemoveFile={removeMonthlyFile}
              />
              {monthlyFiles.length > 0 && (
                <div className="flex gap-3 mt-4">
                  <Button
                    onClick={handleMonthlyAnalyze}
                    disabled={isAnalyzing}
                    className="flex-1"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Data'}
                  </Button>
                  <Button
                    onClick={resetMonthly}
                    variant="outline"
                  >
                    Reset
                  </Button>
                </div>
              )}
            </Card>

            {monthlyData.length > 0 && (
              <MonthlyAnalytics data={monthlyData} />
            )}
          </TabsContent>

          {/* Yearly Analysis Tab */}
          <TabsContent value="yearly" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Upload Yearly Statements (Max 12 Files)</h2>
              <p className="text-sm text-gray-600 mb-4">
                Upload CSV files for each month. Files will be processed in order (1st file = January, 2nd = February, etc.)
              </p>
              <FileUpload
                onFilesSelect={handleYearlyFilesSelect}
                multiple={true}
                maxFiles={12}
                selectedFiles={yearlyFiles}
                onRemoveFile={removeYearlyFile}
              />
              {yearlyFiles.length > 0 && (
                <div className="flex gap-3 mt-4">
                  <Button
                    onClick={handleYearlyAnalyze}
                    disabled={isAnalyzing}
                    className="flex-1"
                  >
                    {isAnalyzing ? 'Analyzing...' : `Analyze ${yearlyFiles.length} Month${yearlyFiles.length > 1 ? 's' : ''}`}
                  </Button>
                  <Button
                    onClick={resetYearly}
                    variant="outline"
                  >
                    Reset
                  </Button>
                </div>
              )}
            </Card>

            {yearlyData.length > 0 && (
              <YearlyAnalytics data={yearlyData} monthNames={monthNames} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}