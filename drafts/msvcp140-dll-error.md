프로그램이나 게임을 실행할 때 **"MSVCP140.dll이(가) 없어 코드 실행을 진행할 수 없습니다"** 같은 오류가 나온다면, 먼저 Microsoft의 **Visual C++ 재배포 가능 패키지(v14)** 를 설치해 보세요. `VCRUNTIME140.dll` 오류도 같은 방법으로 확인할 수 있습니다.

## 오류가 생기는 이유

`MSVCP140.dll`은 Visual C++로 만든 프로그램이 실행될 때 사용하는 런타임 파일입니다. 이 파일이 PC에 없거나 손상되면 프로그램이 시작되지 않습니다.

## 해결 방법

아래 순서대로 진행하고, 단계마다 프로그램을 다시 실행해 보세요.

### 1. Visual C++ 재배포 패키지 설치

Microsoft 공식 주소에서 설치 파일을 내려받습니다.

| 프로그램 종류 | 다운로드 |
|---|---|
| 64비트(x64) | [vc_redist.x64.exe](https://aka.ms/vc14/vc_redist.x64.exe) |
| 32비트(x86) | [vc_redist.x86.exe](https://aka.ms/vc14/vc_redist.x86.exe) |
| ARM64 | [vc_redist.arm64.exe](https://aka.ms/vc14/vc_redist.arm64.exe) |

설치 파일의 종류는 **Windows가 아니라 실행하려는 프로그램에 맞춰야 합니다.** 64비트 Windows에서도 32비트 프로그램에는 x86 패키지가 필요합니다.

일반적인 64비트 Intel·AMD PC에서 프로그램이 몇 비트인지 모르겠다면 **x64와 x86을 모두 설치**하세요.

1. 내려받은 파일을 실행합니다.
2. 사용 조건에 동의하고 설치합니다.
3. 설치가 끝나면 PC를 다시 시작합니다.

이 v14 패키지는 Visual Studio 2017부터 2026까지의 도구로 만든 프로그램이 함께 사용합니다. 2026년 12월에 확인한 Microsoft 문서 기준으로, 최신 버전은 Windows 10과 11, Windows Server 2016·2019·2022·2025를 지원합니다.

### 2. 이미 설치되어 있다면 복구

패키지가 설치되어 있는데도 오류가 나면 파일이 손상됐을 수 있습니다. 위에서 받은 설치 파일을 다시 실행하고 **복구**를 선택하세요. 복구가 끝나면 PC를 다시 시작합니다.

명령어를 사용할 수도 있습니다. 설치 파일이 있는 폴더에서 PowerShell을 열고 실행합니다.

```powershell
.\vc_redist.x64.exe /repair
```

32비트 패키지를 복구할 때는 파일 이름을 `vc_redist.x86.exe`로 바꿉니다.

**더 최신 버전이 이미 설치되어 있으면 설치가 실패할 수 있습니다.** 위 표의 주소에서 최신 설치 파일을 새로 받아 실행하세요.

### 3. 프로그램 다시 설치

런타임을 설치하고 복구해도 한 프로그램에서만 오류가 난다면, 해당 프로그램을 삭제한 뒤 공식 배포처에서 받아 다시 설치합니다. 삭제하기 전에 저장 파일과 설정을 백업하세요. 그래도 해결되지 않으면 프로그램 제작사에 문의합니다.

### 4. Windows 시스템 파일 검사

패키지 설치가 계속 실패하거나 다른 시스템 오류도 함께 나타난다면 Windows 시스템 파일을 검사합니다. 이 검사는 Windows의 보호된 시스템 파일을 복구하는 기능이므로, **재배포 패키지 설치를 대신하지는 않습니다.**

**명령 프롬프트를 관리자 권한으로 실행**한 뒤, 먼저 DISM을 실행합니다. 몇 분 이상 걸릴 수 있습니다.

```dos
DISM.exe /Online /Cleanup-image /Restorehealth
```

작업이 끝나면 같은 창에서 SFC를 실행합니다. 검사가 100% 끝날 때까지 창을 닫지 마세요.

```dos
sfc /scannow
```

검사 후에는 PC를 다시 시작합니다. Windows가 영어로 표시된다면 결과 문구의 의미는 다음과 같습니다.

| 결과 문구 | 의미 |
|---|---|
| did not find any integrity violations | 손상된 시스템 파일을 찾지 못함 |
| found corrupt files and successfully repaired them | 손상된 파일을 복구함 |
| found corrupt files but was unable to fix some of them | 일부 파일을 복구하지 못함 |
| could not perform the requested operation | 검사를 수행하지 못함. 안전 모드에서 다시 실행 |

## DLL 파일만 따로 내려받지 마세요

검색하면 `MSVCP140.dll` 파일 하나를 내려받아 시스템 폴더에 복사하라는 안내가 나오기도 합니다. 이 방법은 권하지 않습니다.

- 출처를 알 수 없는 파일은 변조됐거나 악성코드가 포함됐을 수 있습니다.
- 32비트와 64비트가 맞지 않으면 다른 오류가 생길 수 있습니다.
- 함께 필요한 다른 런타임 파일은 설치되지 않습니다.

Microsoft도 **Microsoft 사이트에서 받지 않은 Visual C++ 재배포 패키지는 설치하지 말라고** 안내합니다.

## 자주 묻는 질문

### 64비트 Windows인데 x86도 설치해야 하나요?

32비트 프로그램을 실행한다면 필요합니다. 설치 경로가 `Program Files (x86)`이라면 32비트 프로그램일 가능성이 높지만, 경로만으로 확정할 수는 없습니다.

### 예전 버전의 Visual C++도 삭제해야 하나요?

이 오류 때문에 먼저 삭제할 필요는 없습니다. 2013 이하의 재배포 패키지는 v14와 따로 설치되며, 다른 프로그램에서 사용할 수 있습니다.

## 참고한 공식 문서

- [최신 Visual C++ 재배포 가능 패키지 다운로드](https://learn.microsoft.com/ko-kr/cpp/windows/latest-supported-vc-redist?view=msvc-170)
- [시스템 파일 검사기로 손상된 시스템 파일 복구하기](https://support.microsoft.com/en-us/topic/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e)
