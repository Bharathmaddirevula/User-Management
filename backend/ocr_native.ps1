param(
    [string]$ImagePath
)

if (-not $ImagePath) {
    Write-Error "Please specify an ImagePath."
    exit 1
}

if (-not (Test-Path $ImagePath)) {
    Write-Error "Image file not found: $ImagePath"
    exit 1
}

try {
    # Load required assemblies
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    [void][Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Foundation, ContentType = WindowsRuntime]
    [void][Windows.Storage.Streams.DataWriter, Windows.Foundation, ContentType = WindowsRuntime]
    [void][Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType = WindowsRuntime]
    [void][Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]

    # Find the AsTask method for IAsyncOperation`1
    $asTaskOp = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
        $_.Name -eq 'AsTask' -and
        $_.GetParameters().Count -eq 1 -and
        $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
    })[0]

    function Wait-Op {
        param($AsyncOp, [Type]$ResultType)
        $closedMethod = $asTaskOp.MakeGenericMethod($ResultType)
        $task = $closedMethod.Invoke($null, @($AsyncOp))
        $awaiter = $task.GetType().GetMethod("GetAwaiter").Invoke($task, @())
        return $awaiter.GetType().GetMethod("GetResult").Invoke($awaiter, @())
    }

    # Check if the file is a PDF
    $isPdf = $ImagePath.ToLower().EndsWith(".pdf")

    if ($isPdf) {
        # 1. Render PDF page 0 to stream
        [void][Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Foundation, ContentType = WindowsRuntime]
        [void][Windows.Data.Pdf.PdfDocument, Windows.Foundation, ContentType = WindowsRuntime]

        $pdfBytes = [System.IO.File]::ReadAllBytes($ImagePath)

        $pdfStream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
        $pdfWriter = New-Object Windows.Storage.Streams.DataWriter($pdfStream)
        $pdfWriter.WriteBytes($pdfBytes)
        
        $pdfStoreOp = $pdfWriter.StoreAsync()
        [void](Wait-Op $pdfStoreOp ([System.UInt32]))

        $pdfFlushOp = $pdfStream.FlushAsync()
        [void](Wait-Op $pdfFlushOp ([System.Boolean]))

        $pdfStream.Seek(0)

        $pdfDocOp = [Windows.Data.Pdf.PdfDocument]::LoadFromStreamAsync($pdfStream)
        $pdfDoc = Wait-Op $pdfDocOp ([Windows.Data.Pdf.PdfDocument])

        if ($pdfDoc.PageCount -eq 0) {
            Write-Error "The PDF document contains no pages."
            exit 1
        }

        $page = $pdfDoc.GetPage(0)
        
        $stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
        $renderOp = $page.RenderToStreamAsync($stream)

        # RenderToStreamAsync returns IAsyncAction (not IAsyncOperation`1)
        # So we await it using System.Threading.Tasks.Task
        $asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
            $_.Name -eq 'AsTask' -and
            $_.GetParameters().Count -eq 1 -and
            $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'
        })[0]
        
        $task = $asTaskAction.Invoke($null, @($renderOp))
        $awaiter = $task.GetType().GetMethod("GetAwaiter").Invoke($task, @())
        [void]$awaiter.GetType().GetMethod("GetResult").Invoke($awaiter, @())

        $stream.Seek(0)
    } else {
        $stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
        # 1. Read the image file bytes
        $bytes = [System.IO.File]::ReadAllBytes($ImagePath)

        # 2. Write bytes to InMemoryRandomAccessStream
        $writer = New-Object Windows.Storage.Streams.DataWriter($stream)
        $writer.WriteBytes($bytes)
        
        $storeOp = $writer.StoreAsync()
        [void](Wait-Op $storeOp ([System.UInt32]))

        $flushOp = $stream.FlushAsync()
        [void](Wait-Op $flushOp ([System.Boolean]))

        $stream.Seek(0)
    }

    # 3. Decode stream to SoftwareBitmap
    $opDecoder = [Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)
    $decoder = Wait-Op $opDecoder ([Windows.Graphics.Imaging.BitmapDecoder])
    
    $opBitmap = $decoder.GetSoftwareBitmapAsync()
    $bitmap = Wait-Op $opBitmap ([Windows.Graphics.Imaging.SoftwareBitmap])

    # 4. Initialize OcrEngine
    $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
    if (-not $engine) {
        $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage("en-US")
    }

    if (-not $engine) {
        Write-Error "Failed to initialize Windows OCR Engine."
        exit 1
    }

    # 5. Run OCR
    $opOcr = $engine.RecognizeAsync($bitmap)
    $ocrResult = Wait-Op $opOcr ([Windows.Media.Ocr.OcrResult])

    # 6. Output the full text line-by-line to preserve structure
    foreach ($line in $ocrResult.Lines) {
        Write-Output $line.Text
    }
} catch {
    Write-Error "OCR Execution failed: $_"
    exit 1
}
