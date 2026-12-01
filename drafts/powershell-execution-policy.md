PowerShell에서 `.ps1` 파일을 실행할 때 **"이 시스템에서 스크립트를 실행할 수 없으므로 … 파일을 로드할 수 없습니다"** 같은 오류가 나올 수 있습니다. PowerShell의 **실행 정책**이 스크립트 실행을 막고 있는 것입니다.

**실행하려는 스크립트를 믿을 수 있는지 먼저 확인하세요.** 출처를 모르는 스크립트는 실행 정책을 바꾸기 전에 사용하지 않는 것이 안전합니다.

## 현재 설정 확인

PowerShell에서 아래 명령을 실행합니다. 설정을 바꾸지 않는 조회 명령입니다.

```powershell
Get-ExecutionPolicy -List
```

Windows 클라이언트에서 아무 정책도 설정하지 않았다면 기본으로 `Restricted`가 적용되어 스크립트 파일을 실행할 수 없습니다.

## 실행 정책의 종류

| 정책 | 의미 |
|---|---|
| Restricted | 명령은 입력할 수 있지만 스크립트 파일은 실행 불가 |
| RemoteSigned | 내 PC에서 만든 스크립트는 실행 가능. 인터넷에서 받은 것은 서명 또는 차단 해제 필요 |
| AllSigned | 모든 스크립트에 신뢰할 수 있는 게시자의 서명 필요 |
| Bypass | 아무것도 차단하지 않고 경고도 표시하지 않음 |

## 해결 방법

### 현재 창에서만 허용

한 번만 실행하면 되는 경우에 적합합니다. **창을 닫으면 설정이 사라집니다.**

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
```

### 내 계정에 계속 적용

직접 만든 스크립트를 자주 실행한다면 현재 사용자에게만 `RemoteSigned`를 설정합니다. 일반적으로 관리자 권한이 필요하지 않습니다.

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 원래대로 되돌리기

위에서 설정한 사용자 정책을 지우려면 `Undefined`로 바꿉니다. 이전에 다른 값을 사용했다면 변경 전 `Get-ExecutionPolicy -List` 결과를 보고 그 값으로 되돌리세요.

```powershell
Set-ExecutionPolicy -ExecutionPolicy Undefined -Scope CurrentUser
```

## 인터넷에서 받은 파일이 계속 차단될 때

`RemoteSigned`에서도 인터넷에서 받은 서명 없는 스크립트는 실행되지 않습니다. **파일 내용을 직접 확인하고 믿을 수 있을 때만** 차단을 해제하세요. 경로와 파일 이름은 실제 파일에 맞게 바꿉니다.

```powershell
Unblock-File -Path .\script.ps1
```

## 설정해도 바뀌지 않을 때

`Get-ExecutionPolicy -List`에서 `MachinePolicy`나 `UserPolicy`에 값이 있으면 **그룹 정책**이 적용된 것입니다. 그룹 정책은 PowerShell에서 설정한 정책보다 우선합니다. 회사나 학교 PC라면 임의로 우회하지 말고 관리자에게 문의하세요.

그룹 정책이 없을 때는 `Process`, `CurrentUser`, `LocalMachine` 순서로 우선 적용됩니다.

## 주의할 점

실행 정책은 **보안 경계가 아니라 실수로 스크립트를 실행하는 것을 줄이는 안전장치**입니다. 정책을 설정했다고 악성 스크립트가 모두 차단되는 것은 아닙니다. 반대로 `Bypass`나 `Unrestricted`를 계속 적용해 둘 이유도 적으므로, 필요한 범위만 허용하세요.

## 참고한 공식 문서

2026년 12월에 Windows PowerShell 5.1 문서에서 확인했습니다.

- [실행 정책 정보(about_Execution_Policies)](https://learn.microsoft.com/ko-kr/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-5.1)
