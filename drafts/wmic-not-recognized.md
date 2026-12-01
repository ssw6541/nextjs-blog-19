명령 프롬프트에서 `wmic`를 입력했더니 **"'wmic'은(는) 내부 또는 외부 명령, 실행할 수 있는 프로그램, 또는 배치 파일이 아닙니다"** 라는 안내가 나올 수 있습니다. 최신 Windows 11에서는 오타가 아니라 **WMIC가 제거됐기 때문**일 수 있습니다.

## Windows 11에서 달라진 점

Microsoft 문서에 따르면 2026년에 지원 중인 Windows 11에서 WMIC가 제거됐습니다. 24H2와 25H2는 2026년 8월 미리 보기 업데이트부터, 26H1은 9월 미리 보기 업데이트부터 적용됐습니다.

**예전처럼 선택적 기능(Feature on Demand)으로 다시 추가할 수 없습니다.** 설정의 선택적 기능이나 DISM 명령으로 추가하라는 오래된 안내는 맞지 않을 수 있습니다.

없어진 것은 `wmic` 명령 도구입니다. Windows의 **WMI 기능은 그대로 지원됩니다.** 따라서 PowerShell로 같은 정보를 조회할 수 있습니다.

## PowerShell 대체 명령

PowerShell을 열고 필요한 명령을 입력합니다. 모두 정보를 조회하는 명령입니다.

### 컴퓨터 부품 확인

CPU 이름:

```powershell
Get-CimInstance Win32_Processor | Select-Object Name
```

메인보드 제조사와 모델:

```powershell
Get-CimInstance Win32_BaseBoard | Select-Object Manufacturer, Product
```

메모리 제조사, 용량(바이트), 속도:

```powershell
Get-CimInstance Win32_PhysicalMemory | Select-Object Manufacturer, Capacity, Speed
```

디스크 모델과 크기(바이트):

```powershell
Get-CimInstance Win32_DiskDrive | Select-Object Model, Size
```

### 제품 정보 확인

BIOS 시리얼 번호:

```powershell
Get-CimInstance Win32_BIOS | Select-Object SerialNumber
```

컴퓨터 모델과 UUID:

```powershell
Get-CimInstance Win32_ComputerSystemProduct | Select-Object Name, UUID
```

**시리얼 번호와 UUID는 PC를 식별할 수 있는 정보입니다.** 게시판이나 화면 캡처에 그대로 공개하지 마세요. 조립 PC 등에서는 시리얼 번호가 의미 없는 기본 문구로 나올 수 있습니다.

### Windows와 프로세스 확인

Windows 이름과 버전:

```powershell
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version
```

실행 중인 프로세스 이름:

```powershell
Get-CimInstance Win32_Process | Select-Object Name
```

## 배치 파일에서 사용하는 방법

명령 프롬프트나 `.bat` 파일에서는 PowerShell을 호출합니다.

```dos
powershell -NoProfile -Command "Get-CimInstance Win32_Processor | Select-Object Name"
```

출력 형식이 `wmic`와 다릅니다. 배치 파일에서 결과 문자열을 잘라 사용했다면 **명령만 바꾸지 말고 결과 처리 부분도 확인**하세요.

## 예전 프로그램에 wmic가 꼭 필요할 때

먼저 프로그램 제작사의 업데이트를 확인하세요. Microsoft 지원 문서는 당장 바꾸기 어려운 경우를 위한 **임시 조치용 설치 패키지**를 안내하지만, 안전한 장기 해결책은 아니라고 설명합니다. 문서에는 이 패키지가 지원하는 Windows 버전도 명시되어 있지 않습니다. 필요하다면 아래 지원 문서에서 최신 주의 사항을 직접 확인한 뒤 판단하세요.

- [Microsoft 지원: Windows에서 WMIC 제거](https://support.microsoft.com/en-us/topic/windows-management-instrumentation-command-line-wmic-removal-from-windows-e9e83c7f-4992-477f-ba1d-96f694b8665d)

출처를 알 수 없는 `wmic.exe` 파일을 내려받아 복사하지 마세요.

## 확인 환경과 참고 문서

위의 PowerShell 조회 명령은 2026년 12월, `wmic`가 없는 Windows 11 PC(빌드 26200)에서 실행되는 것을 확인했습니다.

- [Microsoft Learn: WMIC](https://learn.microsoft.com/en-us/windows/win32/wmisdk/wmic)
- [Windows에서 더 이상 사용되지 않는 기능](https://learn.microsoft.com/ko-kr/windows/whats-new/deprecated-features)

스크립트 파일 실행이 차단된다면 [PowerShell 스크립트 실행 오류 해결](/blog/powershell-%EC%8A%A4%ED%81%AC%EB%A6%BD%ED%8A%B8-%EC%8B%A4%ED%96%89-%EC%98%A4%EB%A5%98-%ED%95%B4%EA%B2%B0) 글을 확인하세요.
