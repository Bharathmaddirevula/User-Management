Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile, Windows.Foundation, ContentType = WindowsRuntime]

$op = [Windows.Storage.StorageFile]::GetFileFromPathAsync("C:\Users\Bharath kumar reddy\Desktop\User Management\frontend\src\assets\hero.png")

$getAwaiterOp = [WindowsRuntimeSystemExtensions].GetMember('GetAwaiter').Where({ 
    $PSItem.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' 
}, 'First')[0]

function Await-WinRt {
    param($AsyncOp)
    $interfaces = $AsyncOp.GetType().GetInterfaces()
    # Find IAsyncOperation`1
    $targetInterface = $null
    foreach ($iface in $interfaces) {
        # Actually, let's just find IAsyncOperation`1 using reflection or name
    }
    # Wait, let's just use the known AsTask method for IAsyncOperation`1
    $asTaskMethods = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' }
    # Find the one with 1 parameter where name of parameter is IAsyncOperation`1
    $matchingMethod = $null
    foreach ($method in $asTaskMethods) {
        $params = $method.GetParameters()
        if ($params.Count -eq 1 -and $params[0].ParameterType.Name -like "IAsyncOperation*") {
            $matchingMethod = $method
            break
        }
    }
    
    # We can get the generic argument by name from the type string, e.g. "Windows.Storage.StorageFile"
    # Or let's just get the generic argument of the IAsyncOperation interface.
    # Wait, the interface is implemented on the COM object? No, GetInterfaces was empty!
    # Ah! If GetInterfaces was empty, then how did we find the generic arguments?
    # Oh! In Await-WinRt, $interfaces = $AsyncOp.GetType().GetInterfaces() was empty!
    # So $targetInterface was null!
    # That means $genericArgs was empty or $matchingMethod was null!
    # And we got a null-valued expression error!
    # But wait, why did it work in print_interfaces.ps1? In print_interfaces, GetInterfaces() was empty.
    # So in Await-WinRt, how did it work previously? It failed with "Method invocation failed because COM object does not contain a method named 'OpenAsync'"!
    # Wait! In the run where it failed with 'OpenAsync', why did it get past Await-WinRt?
    # Ah! Because in that run, Await-WinRt was different! Let's check our ocr_native.ps1:
    # Yes! In that run, Await-WinRt did:
    # foreach ($iface in $interfaces) { ... }
    # Since $interfaces was empty, it didn't find IAsyncOperation`1.
    # Then it fell into:
    # if ($null -eq $targetInterface) {
    #     if ($AsyncOp.GetType().Name -like "*Task*") { return $AsyncOp.Result }
    #     return $AsyncOp
    # }
    # So it returned the raw $AsyncOp (the IAsyncOperation COM object itself) without awaiting it!
    # And then we called .OpenAsync on the uncompleted IAsyncOperation COM object, which failed!
}

# Let's see what is the type of $op:
Write-Output "Op type: $($op.GetType().FullName)"
