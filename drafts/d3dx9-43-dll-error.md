오래된 게임을 실행할 때 **`d3dx9_43.dll`이 없다**는 오류가 나올 수 있습니다. Windows에 DirectX 12가 있어도 나타날 수 있는 오류입니다. Microsoft의 **DirectX 최종 사용자 런타임**을 설치해 해결해 보세요.

## DirectX 12가 있는데 왜 오류가 날까

Windows 10과 11에는 DirectX 11.3과 12가 포함되어 있습니다. 하지만 예전 게임이 사용하는 D3DX9 같은 구성 요소는 DirectX 최종 사용자 런타임으로 따로 설치합니다. `d3dx9_43.dll`은 이 D3DX9에 속한 파일입니다.

이 런타임을 설치해도 **Windows의 DirectX 버전은 바뀌지 않습니다.** 설치한다고 DirectX가 9로 낮아지지 않습니다.

## 설치 파일 선택

두 가지 중 하나만 사용하면 됩니다.

| 설치 파일 | 특징 |
|---|---|
| [웹 설치 프로그램](https://www.microsoft.com/en-us/download/details.aspx?id=35) | 파일이 작고, 설치할 때 인터넷 연결이 필요함 |
| [June 2010 오프라인 패키지](https://www.microsoft.com/en-us/download/details.aspx?id=8109) | 약 96MB이고, 인터넷이 없는 PC에서도 설치할 수 있음 |

Microsoft 다운로드 페이지의 **지원 운영체제 목록에는 Windows 7 이전 계열만 적혀 있고 Windows 10과 11은 없습니다.** Windows 10과 11에서 사용할 때는 이 점을 알고 진행하세요. 또한 설치한 DirectX 런타임은 제거할 수 없다고 안내되어 있으므로, 필요하면 설치 전에 복원 지점을 만드세요.

## 웹 설치 프로그램으로 설치

1. 위 링크에서 `dxwebsetup.exe`를 내려받아 실행합니다.
2. 사용 조건을 확인하고 설치를 진행합니다.
3. 함께 설치할 프로그램을 권하는 선택지가 보이면 필요한 것만 선택합니다.
4. 설치가 끝나면 PC를 다시 시작하고 게임을 실행합니다.

## 오프라인 패키지로 설치

오프라인 패키지는 **압축을 푸는 단계와 설치하는 단계가 나뉩니다.**

1. `directx_Jun2010_redist.exe`를 실행합니다.
2. 압축을 풀 **빈 폴더**를 만들어 선택합니다.
3. 그 폴더에서 `DXSETUP.exe`를 실행합니다.
4. 설치가 끝나면 PC를 다시 시작합니다. 압축을 풀었던 폴더는 설치 후에 삭제해도 됩니다.

## 그래도 오류가 날 때

- 게임의 **파일 무결성 검사**나 복구 기능을 실행합니다.
- 게임을 삭제한 뒤 공식 배포처에서 받아 다시 설치합니다. 먼저 저장 파일을 백업하세요.
- 게임 설치 폴더에 출처를 알 수 없는 `d3dx9_43.dll`을 넣은 적이 있다면 그 파일을 치우고 다시 확인합니다.
- `MSVCP140.dll` 오류가 함께 나타나면 [MSVCP140.dll 오류 해결 방법](/blog/%EC%9C%88%EB%8F%84%EC%9A%B0-msvcp140-dll-%EC%97%86%EC%9D%8C-%EC%98%A4%EB%A5%98-%ED%95%B4%EA%B2%B0)을 확인하세요. 서로 다른 패키지가 필요합니다.

## DLL 파일 하나만 내려받지 마세요

DLL 배포 사이트에서 파일 하나를 받아 `System32` 폴더에 복사하는 방법은 권하지 않습니다. 파일이 변조됐는지 확인하기 어렵고, 32비트와 64비트 파일을 잘못 넣으면 다른 오류가 생길 수 있습니다. **Microsoft 설치 패키지를 사용하세요.**

## 참고한 공식 문서

2026년 12월에 확인한 내용입니다.

- [DirectX 최종 사용자 런타임 웹 설치 프로그램](https://www.microsoft.com/en-us/download/details.aspx?id=35)
- [DirectX 최종 사용자 런타임(June 2010)](https://www.microsoft.com/en-us/download/details.aspx?id=8109)
- [최신 버전의 DirectX를 설치하는 방법](https://support.microsoft.com/en-us/topic/how-to-install-the-latest-version-of-directx-d1f5ffa5-dae2-246c-91b1-ee1e973ed8c2)
