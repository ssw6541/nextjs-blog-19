오래된 프로그램을 실행하면 **.NET Framework 3.5를 설치하라**는 안내가 나올 때가 있습니다. Windows 11은 버전에 따라 설치 방법이 다르므로, 먼저 내 PC의 버전을 확인하세요.

## 내 Windows 버전 확인

`Windows 키 + R`을 누르고 `winver`를 입력합니다. 창에 표시되는 **OS 빌드** 번호를 확인하세요.

| 내 Windows | 설치 방법 |
|---|---|
| Windows 10 | Windows 기능 켜기 |
| Windows 11 25H2 이하 | Windows 기능 켜기 |
| Windows 11 26H1(빌드 28000) 이상 | 별도 설치 파일 |

## Windows 10, Windows 11 25H2 이하

### Windows 기능에서 설치

1. 시작 메뉴에서 **Windows 기능**을 검색해 **Windows 기능 켜기/끄기**를 엽니다.
2. **.NET Framework 3.5(.NET 2.0 및 3.0 포함)** 항목을 선택합니다.
3. **확인**을 누르고 안내에 따라 파일을 받습니다.
4. 다시 시작하라는 안내가 나오면 PC를 다시 시작합니다.

### 명령어로 설치

**명령 프롬프트를 관리자 권한으로 실행**한 뒤 입력합니다. Windows Update에서 파일을 받으므로 인터넷 연결이 필요합니다.

```dos
DISM /Online /Enable-Feature /FeatureName:NetFx3 /All
```

### 설치 미디어로 설치

Windows Update를 사용할 수 없다면 Windows 설치 미디어의 파일을 사용할 수 있습니다. 아래는 설치 미디어가 `D:` 드라이브인 경우입니다. 드라이브 문자는 내 PC에 맞게 바꾸세요.

```dos
DISM /Online /Enable-Feature /FeatureName:NetFx3 /All /LimitAccess /Source:D:\sources\sxs
```

**설치 미디어는 현재 PC와 같은 Windows 버전이어야 합니다.** 버전이 다른 파일을 사용하면 시스템이 지원되지 않는 상태가 될 수 있습니다.

## Windows 11 26H1(빌드 28000) 이상

이 버전부터는 .NET Framework 3.5를 Windows 기능으로 설치할 수 없고, **별도 설치 파일**만 사용할 수 있습니다.

- [Windows 11 26H1용 .NET Framework 3.5 설치 파일](https://go.microsoft.com/fwlink/?LinkID=2337635)

이 설치 파일은 표시된 Windows 버전에서만 동작합니다. 다른 버전에서는 사용하지 마세요.

## 설치 중 오류가 날 때

`0x800F081F`, `0x800F0906`, `0x800F0907`, `0x800F0922`는 Microsoft 문서에도 언급되는 .NET Framework 3.5 설치 오류 코드입니다. 다음 순서로 점검해 보세요.

1. 인터넷 연결을 확인하고 PC를 다시 시작한 뒤 다시 설치합니다.
2. Windows 기능에서 실패했다면 위의 DISM 명령으로 시도합니다.
3. Windows Update를 사용할 수 없다면 같은 버전의 설치 미디어를 지정합니다.
4. 회사나 학교 PC라면 업데이트가 정책으로 제한돼 있을 수 있으므로 관리자에게 문의합니다.

코드별 원인과 해결 방법은 Microsoft 지원 사이트에서 해당 코드를 검색해 확인하세요.

## DLL 파일을 따로 받을 필요는 없습니다

.NET Framework는 파일 하나를 복사해서 설치하는 구성 요소가 아닙니다. 출처를 알 수 없는 설치 파일이나 DLL은 사용하지 말고, 위의 Windows 기능이나 Microsoft 설치 파일을 이용하세요.

## 지원 종료일

Microsoft 문서 기준으로 .NET Framework 3.5의 지원은 **2029년 1월 9일**에 종료됩니다. 프로그램을 계속 사용해야 한다면 제작사의 최신 버전도 확인해 보세요.

## 참고한 공식 문서

2026년 12월에 확인한 내용입니다.

- [Windows에 .NET Framework 3.5 설치](https://learn.microsoft.com/ko-kr/dotnet/framework/install/dotnet-35-windows)
- [Windows 11의 .NET Framework 3.5](https://learn.microsoft.com/ko-kr/dotnet/framework/install/dotnet-35-windows-11)
- [DISM으로 .NET Framework 3.5 배포](https://learn.microsoft.com/ko-kr/windows-hardware/manufacture/desktop/deploy-net-framework-35-by-using-deployment-image-servicing-and-management--dism)
