# FP2 - 아두이노 족압 센서 × 모바일 실시간 시각화 앱


## v1.1 개선 사항

v1.0 리팩토링 이후 실제 동작 검증에서 **버그 3건**, **설계 결함 2건**, **UX 개선 4건**을 수정했다.

### 버그 수정

**1. 녹화 데이터가 비어 있는 문제**

`handleRecord`에서 `setTimeout` 콜백이 10초 뒤에 실행될 때, `data` 변수가 녹화 시작 시점의 값에 고정되어 있었다. 함수형 컴포넌트에서 비동기 콜백은 선언 시점의 상태를 캡처하기 때문에, 10초 동안 축적된 최신 데이터를 읽지 못한다.

Zustand의 `get()` API로 콜백 실행 시점의 최신 상태를 직접 읽도록 `captureRecordedData` 함수를 만들어 해결했다. 복사 시 spread 연산자로 새 배열을 생성해 원본 오염도 방지했다.

**2. 녹화 화면 진입 시 무한 리렌더링**

`RecordedChartScreen`에서 `recordedData`가 `null`일 때 매 렌더마다 새 빈 배열을 생성했는데, 이 배열이 `useEffect` 의존성에 들어 있어서 무한 루프가 발생했다. 배열은 내용이 같아도 새로 만들면 참조가 달라지기 때문이다.

`useMemo`로 감싸서 `recordedData`가 실제로 바뀔 때만 새 배열을 생성하도록 수정했다.

**3. API 키 없을 때 앱이 깨지는 문제**

챗봇과 뉴스 화면이 API 키 없이는 에러만 표시했다. API 키가 placeholder 상태이면 미리 준비한 데모 데이터를 보여주도록 변경했다. API 호출이 실패하는 경우에도 동일하게 데모 데이터로 전환된다.

### 기능 및 UX 개선

| 항목 | 내용 |
|------|------|
| 데이터 히스토리 | 센서당 보존 수 10개 → 30개로 확장. 메모리 증가 약 7.7KB |
| 빈 상태 안내 | 데이터가 없을 때 "Demo 버튼을 눌러 샘플 데이터를 생성하세요" 안내 표시 |
| 실시간 통계 | 홈 화면과 녹화 화면에 최소/평균/최대값 통계 바 추가 |
| 차트 품질 | 2D 라인에 그라디언트 적용, 3D에 자동 회전과 Bloom 후처리 효과 추가, 로딩 인디케이터 표시 |
| 애니메이션 | Moti + Reanimated로 녹화 펄스, 타이핑 인디케이터, 리스트 순차 진입, 스프링 물리 모션 적용 |
| 하이브리드 스타일링 | 복잡한 화면에는 `StyleSheet.create` 재도입. 조건부 스타일, 동적 값, 서드파티 컴포넌트에서 NativeWind보다 안정적 |

---

아래 내용은 초기 개발 이후, 코드 품질과 유지보수성을 높이기 위해 전면 리팩토링한 사항을 정리한 것이다.

### 1. JavaScript에서 TypeScript로 전환

**기존**: 전체 코드베이스가 JavaScript로 작성되어 있었다. 컴포넌트 간에 주고받는 데이터의 형태가 코드상에 명시되지 않아서, 구조를 변경할 때마다 런타임에서야 에러를 발견할 수 있었다.

**변경 이유**: TypeScript를 도입하면 컴파일 타임에 타입 미스매치를 잡을 수 있다. 특히 이 프로젝트에서 센서 데이터의 형태가 `[row, col, value]` 튜플인데, JavaScript에서는 이 구조를 강제할 방법이 없었다. `SensorDataPoint = [number, number, number]` 같은 타입 별칭을 정의해두면 addData에 잘못된 형태의 배열을 전달하는 실수를 방지할 수 있다.

**성능 관점**: TypeScript 자체가 런타임 성능에 영향을 주지는 않는다. 컴파일 결과물은 동일한 JavaScript이기 때문이다. 다만 빌드 시간이 타입 검사 만큼 증가하는데, 이 프로젝트 규모에서는 체감되지 않는 수준이다. 실질적인 이점은 성능이 아니라 안정성과 리팩토링 안전성에 있다. IDE 자동완성과 인라인 에러 표시도 개발 속도를 높여준다.


### 2. Context API에서 Zustand로 상태관리 전환

**기존**: React의 Context API(`DataContext.js`)로 16개 센서 데이터를 전역 관리했다. `DataProvider`가 App 최상단에 위치해서 센서 데이터가 변경될 때마다 Provider 하위의 전체 컴포넌트 트리가 리렌더링 대상이 됐다.

**변경 이유**: Context API는 값이 변경되면 해당 Context를 구독하는 모든 컴포넌트가 리렌더링된다. React는 Context 값을 참조 비교하는데, 센서 데이터 배열은 매 업데이트마다 새 객체가 생성되므로 항상 "변경됨"으로 판단된다. 결과적으로 센서 데이터와 무관한 뉴스 화면, 챗봇 화면까지 1초마다 불필요한 리렌더링이 발생했다.

Zustand는 선택적 구독 방식을 사용한다. 컴포넌트가 `useSensorStore((state) => state.data)`처럼 필요한 부분만 구독하면, 해당 값이 변경될 때만 리렌더링이 발생한다.

또한 Context API는 Provider 컴포넌트로 감싸야 하는 구조적 제약이 있어서 컴포넌트 트리가 깊어진다. Zustand는 Provider가 필요 없고, 어떤 컴포넌트에서든 훅 호출 한 줄로 접근 가능하다.

**성능 관점**: 1초 간격으로 센서 데이터가 갱신되는 이 앱의 특성상, Context 방식에서는 매초 전체 트리에 리렌더링이 전파된다. Zustand 전환 후에는 실제로 센서 데이터를 보여주는 홈 화면과 차트 컴포넌트만 리렌더링되고, 나머지 5개 탭은 영향을 받지 않는다.

추가로, 녹화 데이터를 route params로 전달하던 방식도 Zustand 스토어로 옮겼다. React Navigation 공식 문서에서는 route params에 큰 객체를 넣는 것을 안티패턴으로 명시하고 있다. params는 직렬화 가능해야 하고, deep link 복원이나 상태 영속화 시 문제가 된다. 스토어 이동으로 이 문제를 해소했다.


### 3. StyleSheet.create에서 NativeWind(Tailwind CSS)로 스타일링 전환

**기존**: 각 컴포넌트 파일 하단에 `StyleSheet.create({...})`로 스타일 객체를 정의하고, JSX에서 `style={styles.container}` 형태로 참조했다. 스타일과 마크업이 물리적으로 분리되어 있어서, 특정 요소의 스타일을 확인하려면 파일 상단의 JSX와 하단의 StyleSheet 사이를 왕복해야 했다.

**변경 이유**: NativeWind는 Tailwind CSS의 유틸리티 클래스 패턴을 React Native에 가져온다. `className="bg-slate-800 rounded-2xl p-4"`처럼 인라인으로 스타일을 작성하면 마크업과 스타일을 한 눈에 파악할 수 있다. 웹 프로젝트에서 Tailwind를 사용한 경험이 있어서 동일한 멘탈 모델을 유지하고 싶었다.

NativeWind v4는 babel 단계에서 className 문자열을 파싱하여 React Native의 StyleSheet 객체로 변환한다. 즉, 런타임에 문자열 파싱이 일어나는 것이 아니라 빌드 타임에 미리 변환되므로, 최종 실행 코드는 기존 StyleSheet.create 방식과 동일하다.

**성능 관점**: 빌드 타임 변환이므로 런타임 성능 차이는 사실상 없다. 성능보다는 개발 생산성이 전환의 핵심 동기다. 색상, 간격, 모서리 반경 등의 디자인 값이 Tailwind 설정에 중앙화되어 있어서 앱 전체의 시각적 일관성을 유지하기 쉬워졌다.


### 4. 애니메이션 도입

**기존**: 애니메이션이 전혀 없었다. 화면 전환이 즉각적이고, 요소가 생기거나 사라질 때 시각적 피드백이 없었다.

**변경 이유**: Moti는 Reanimated 위에 선언적 API를 제공하는 라이브러리다. 웹의 Framer Motion과 유사한 패턴을 사용한다.

Reanimated를 직접 사용하면 worklet 함수, shared value, useAnimatedStyle 등을 직접 다뤄야 하는데, 이 프로젝트에서 필요한 애니메이션은 진입 페이드인, 카드 등장, 타이핑 인디케이터 같은 비교적 단순한 것들이다. Moti를 쓰면 `<MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} />`처럼 한 줄로 처리할 수 있어서 코드가 간결해진다.

**성능 관점**: Reanimated는 애니메이션을 JS 스레드가 아닌 UI 스레드에서 실행한다. 기본 Animated API는 JS 스레드에서 매 프레임 계산하고 브릿지를 거치는 구조라 JS가 바쁘면 애니메이션이 끊긴다. Reanimated는 네이티브 모듈에서 직접 UI를 업데이트하므로 JS 부하와 무관하게 60fps를 유지한다.


### 5. Stack Navigator 단일 구조에서 Bottom Tab + Stack 복합 구조로 전환

**기존**: `createStackNavigator` 하나에 Home, Settings, About, Chatbot, RecordedSensorChart, BluetoothDataReceiver, News 총 7개 화면을 등록했다. 홈 화면에서만 다른 화면으로 이동할 수 있었고, 뉴스를 보다가 챗봇으로 가려면 뒤로가기로 홈에 돌아가서 다시 이동해야 했다.

**변경 이유**: `createBottomTabNavigator`로 5개 탭(센서, 연결, 상담, 뉴스, 설정)을 분리하고, 센서 탭 내부에만 Stack Navigator를 두어 녹화 데이터 화면으로의 push/pop을 지원하는 구조로 변경했다.

이 구조에서는 각 탭이 독립적인 네비게이션 상태를 유지한다. 뉴스 탭에서 특정 카테고리를 선택한 상태로 챗봇 탭에 갔다가 돌아오면, 뉴스 탭의 상태(선택된 카테고리, 스크롤 위치)가 그대로 보존된다. Stack 단일 구조에서는 화면을 떠나면 컴포넌트가 unmount되어 상태가 초기화됐다.

**성능 관점**: Bottom Tab은 기본적으로 한 번 마운트된 탭 화면을 메모리에 유지한다(lazy: false가 기본값). 이 때문에 초기 로딩 시 5개 탭 모두의 컴포넌트가 마운트되어 메모리 사용량이 Stack 방식보다 약간 높다. 그러나 탭 전환 시 매번 컴포넌트를 새로 생성하고 API를 재호출하는 비용이 사라지므로, 체감 전환 속도는 빨라진다. 필요하다면 `lazy: true` 옵션으로 방문하지 않은 탭의 마운트를 지연시킬 수 있다.


### 6. 차트 렌더링 로직 중복 제거

**기존**: `SensorChart.js`와 `RecordedSensorChart.js`에 ECharts 초기화, 2D/3D 옵션 생성, WebView HTML 템플릿, injectJavaScript 호출 로직이 거의 동일하게 복사되어 있었다. 차트 스타일이나 옵션을 수정하면 두 파일을 동시에 고쳐야 했고, 하나만 고치면 동작이 달라지는 문제가 있었다.

**변경 이유**: 중복 코드를 제거하기 위해 차트 관련 로직을 `ChartWebView.tsx`라는 단일 컴포넌트로 추출했다. 이 컴포넌트는 센서 값, 3D 여부, 전체 센서 표시 여부 세 가지 props만 받아서 차트를 그린다. 홈 화면과 녹화 화면 모두 이 컴포넌트를 사용한다.

차트 옵션 생성 함수를 `useCallback`으로 감싸서 의존하는 데이터가 변하지 않으면 함수 참조가 유지되도록 했다. 이렇게 하면 useEffect에서 불필요한 재실행을 방지할 수 있다.

**성능 관점**: 컴포넌트 추출 자체는 런타임 성능에 직접적인 영향이 없다. 다만 useCallback으로 차트 옵션 빌더를 메모이제이션하면서, 센서 선택이나 3D 토글이 바뀌지 않았을 때 불필요한 JavaScript injection이 발생하지 않도록 했다. WebView로의 injectJavaScript 호출은 브릿지를 통한 비동기 통신이므로, 불필요한 호출을 줄이는 것이 의미 있다.


### 7. 플랫 파일 구조에서 역할별 폴더 구조로 전환

**기존**: 15개 JavaScript 파일이 프로젝트 루트에 일렬로 나열되어 있었다. App.js, SensorChart.js, Chatbot.js, NewsItem.js 등이 같은 레벨에 섞여 있어서 파일이 늘어날수록 찾기가 어려워졌다.

**변경 이유**: `src/` 하위에 `screens/`, `components/`, `stores/`, `navigation/`, `types/` 다섯 개 폴더로 분리했다.

- **screens/**: 각 탭에 대응하는 화면 단위 컴포넌트. 라우팅의 직접 대상.
- **components/**: 여러 화면에서 재사용되는 UI 조각. ChartWebView, SensorSelector 등.
- **stores/**: Zustand 스토어. 전역 상태의 스키마와 액션이 한 곳에 모여 있다.
- **navigation/**: 라우팅 설정. 탭 구조와 스택 중첩이 정의되어 있다.
- **types/**: 공통 타입 정의. 컴포넌트 간 데이터 형태의 단일 기준점.

이 구조에서는 기능 추가 시 어디에 파일을 만들어야 하는지 명확하다. 새 화면이면 screens/, 공유 UI면 components/, 공유 상태면 stores/에 추가하면 된다.


### 8. 사용자 피드백 및 에러 처리 개선

**기존**: 에러 발생 시 `console.error`만 호출하고, 사용자에게는 아무런 피드백이 없었다. 수동 데이터 입력 시 형식이 틀려도 콘솔에만 로그가 찍힐 뿐이었다.

**변경 이유**: 모바일 앱에서 콘솔 로그는 사용자가 볼 수 없다. 형식 오류, 네트워크 오류 등의 상황에서 `Alert.alert()`를 사용해 시각적 피드백을 제공하도록 변경했다. 챗봇에서도 API 호출 실패 시 에러 메시지를 봇 발화로 추가하여 대화 흐름이 끊기지 않도록 했다.

블루투스 화면에서는 수신 프레임 카운터를 추가하여 데이터가 정상적으로 들어오고 있는지 실시간으로 확인할 수 있게 했다. 연결 상태를 색상 표시로 한눈에 파악 가능하다.


### 변경 사항 요약

| 항목 | 기존 | 변경 후 | 핵심 근거 |
|------|------|---------|-----------|
| 언어 | JavaScript | TypeScript | 컴파일 타임 타입 검증, 리팩토링 안전성 |
| 상태관리 | Context API | Zustand | 선택적 구독으로 불필요한 리렌더링 제거 |
| 스타일링 | StyleSheet.create | NativeWind (Tailwind) | 빌드 타임 변환, 마크업-스타일 동시 파악 |
| 애니메이션 | 없음 | Reanimated + Moti | UI 스레드 실행으로 JS 부하와 무관한 60fps |
| 네비게이션 | Stack 단일 | Bottom Tab + Stack | 탭 상태 보존, O(1) 화면 전환 |
| 차트 로직 | 2개 파일 중복 | ChartWebView 단일 컴포넌트 | DRY 원칙, useCallback 메모이제이션 |
| 폴더 구조 | 루트 플랫 | src/ 역할별 분리 | 관심사 분리, 확장성 |
| 에러 처리 | console.error | Alert + UI 인디케이터 | 사용자 가시성 확보 |
| 코드 품질 | 없음 | ESLint + Prettier | 일관된 포맷, 잠재적 버그 사전 감지 |

---


## 프로젝트 개요

아두이노에 연결된 4x4 압력 센서 매트릭스에서 측정한 족압 데이터를 **BLE 통신으로 모바일 앱에 실시간 전송**하고, 이를 2D/3D 차트로 시각화하는 React Native 기반 앱이다. 센서 데이터 기반 GPT-4 건강 상담 챗봇과 네이버 뉴스 연동 기능도 포함되어 있다.

개인 프로젝트로, **하드웨어 입력 → 무선 통신 → 실시간 렌더링**으로 이어지는 전체 데이터 파이프라인을 직접 설계하고 구현했다.

### 하드웨어 구성

```
[압력 센서 16개]  →  [아두이노 / ESP32]  --(BLE)--→  [모바일 앱]
   4x4 매트릭스        아날로그 입력 + 직렬화       실시간 차트 렌더링
```

- **센서**: 4행 4열 압력 센서 배열로 16개 지점의 압력값을 측정
- **마이크로컨트롤러**: 아두이노 또는 ESP32에서 16개 아날로그 값을 읽어 `[row, col, value]` 형태로 직렬화
- **통신**: BLE UART 프로토콜로 1초 간격 전송. 모바일 앱에서 수신 후 파싱하여 Zustand 스토어에 저장
- **시각화**: WebView 내부의 ECharts로 2D/3D 차트를 렌더링하고, 데이터 변경 시 JavaScript injection으로 실시간 갱신

### 📱 앱 스크린샷

| 2D 차트 (실시간) | 3D 차트 | 녹화 중 |
|:---:|:---:|:---:|
| ![2D 차트](assets/2d.png) | ![3D 차트](assets/3d.png) | ![녹화](assets/recording.png) |

| BLE 연결 | AI 건강 상담 | 뉴스 피드 |
|:---:|:---:|:---:|
| ![BLE 연결](assets/ble.png) | ![챗봇](assets/chatbot.png) | ![뉴스](assets/news.png) |


## 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | React Native 0.74.5, Expo SDK 51 |
| 언어 | TypeScript |
| 스타일링 | NativeWind (Tailwind CSS for React Native) |
| 상태관리 | Zustand |
| 애니메이션 | React Native Reanimated + Moti |
| 네비게이션 | React Navigation (Bottom Tabs + Stack) |
| 차트 | ECharts 5 + ECharts-GL 2 (WebView 내 렌더링) |
| BLE 통신 | react-native-ble-plx |
| 하드웨어 | Arduino / ESP32 + 4x4 압력 센서 매트릭스 |
| AI 챗봇 | OpenAI GPT-4 API |
| 뉴스 API | 네이버 검색 API |
| UI | expo-linear-gradient, @expo/vector-icons (Ionicons) |
| 코드 품질 | ESLint, Prettier |


## 주요 기능

### 1. 실시간 센서 데이터 시각화

16개(4x4 배열) 족압 센서의 압력값을 실시간으로 수신하여 차트로 표시한다.

<p align="center">
  <img src="assets/2d.png" width="280" alt="2D 라인 차트">
  <img src="assets/3d.png" width="280" alt="3D 바 차트">
</p>

- **3D 바 차트**: ECharts-GL의 bar3D를 사용해 4x4 격자 위에 압력값을 높이로 매핑. 압력 강도에 따라 색상이 변하도록 visualMap을 적용했다.
- **2D 라인 차트**: 개별 센서의 시간별 압력 변화를 곡선 그래프로 표현. 영역 그라디언트를 적용해 데이터 추세를 시각적으로 강조했다.
- **센서 전환**: 하단 수평 스크롤 칩으로 개별 센서를 선택하거나 전체를 한 번에 조회할 수 있다.
- **데이터 테이블**: 토글 버튼으로 센서별 원시 수치를 카드 형태로 표시/숨김 가능.

### 2. 데이터 녹화 및 재생

<p align="center">
  <img src="assets/recording.png" width="280" alt="녹화 중 화면">
</p>

- 블루투스 화면 또는 홈 화면에서 10초간 센서 데이터를 녹화한 뒤, 별도 화면에서 녹화된 스냅샷을 동일한 차트로 분석할 수 있다.
- 녹화 데이터는 Zustand 전역 스토어에 저장되어 화면 간 공유된다.

### 3. 아두이노 BLE 데이터 수신

<p align="center">
  <img src="assets/ble.png" width="280" alt="BLE 연결 화면">
</p>

- 아두이노/ESP32에 연결된 압력 센서에서 BLE UART로 데이터를 수신하는 구조. 마이크로컨트롤러에서 `[row, col, value]` 형태로 직렬화한 데이터를 앱에서 파싱하여 스토어에 저장한다.
- 실시간 데이터 스트리밍에서 발생하는 문제들—프레임 유실, 데이터 버퍼 관리, 동기화—을 슬라이딩 윈도우 구조와 Zustand 상태 관리로 해결했다.
- 하드웨어 없이도 테스트할 수 있도록 1초 간격 랜덤 데이터 생성기를 병행 구현했다. 시작/정지 토글, 수신 프레임 카운터, 수동 JSON 입력 기능을 제공한다.

### 4. AI 건강 상담 챗봇

<p align="center">
  <img src="assets/chatbot.png" width="280" alt="AI 챗봇 화면">
</p>

- OpenAI GPT-4 API를 호출하여 "발바닥 건강 전문가 헬스풋" 페르소나로 대화한다.
- 모던 채팅 버블 UI로 구현. 사용자/봇 메시지가 좌우 정렬되고, 타임스탬프와 타이핑 인디케이터가 표시된다.
- 대화 이력을 누적 전달하는 다중 대화 구조.
- useRef로 초기 메시지 중복 전송을 방지했다.
- KeyboardAvoidingView를 적용해 iOS에서 키보드가 입력란을 가리지 않도록 처리했다.

### 5. 뉴스 피드

<p align="center">
  <img src="assets/news.png" width="280" alt="뉴스 피드 화면">
</p>

- 네이버 검색 API로 건강 관련 뉴스를 가져온다.
- 카테고리 필터(전체, 비즈니스, 건강, 과학 등)를 필 형태 UI로 제공한다.
- 뉴스 카드에 순차적 스태거 애니메이션을 적용해 진입 시 자연스럽게 나타난다.
- HTML 태그가 포함된 네이버 API 응답의 title/description을 정제하여 표시한다.


## 프로젝트 구조

```
FP2/
├── App.tsx                           # 루트. SafeAreaProvider + NavigationContainer
├── global.css                        # NativeWind Tailwind 진입점
├── tailwind.config.js                # Tailwind 설정
├── metro.config.js                   # Metro + NativeWind 번들러 설정
├── babel.config.js                   # Babel (NativeWind + Reanimated)
├── tsconfig.json                     # TypeScript 설정
├── nativewind-env.d.ts               # NativeWind 타입 선언
├── app.json                          # Expo 설정 (블루투스 권한)
├── package.json                      # 의존성
├── .prettierrc                       # Prettier 설정
├── src/
│   ├── types/
│   │   └── index.ts                  # 공통 타입 (SensorDataPoint, ChatMessage, NewsArticle)
│   ├── stores/
│   │   └── useSensorStore.ts         # Zustand 센서 데이터 스토어
│   ├── navigation/
│   │   └── AppNavigator.tsx          # Bottom Tab + Stack 복합 네비게이션
│   ├── screens/
│   │   ├── HomeScreen.tsx            # 메인 센서 차트 화면
│   │   ├── RecordedChartScreen.tsx   # 녹화 데이터 재생 화면
│   │   ├── BluetoothScreen.tsx       # BLE 연결/Mock 데이터 화면
│   │   ├── ChatbotScreen.tsx         # GPT-4 건강 상담 챗봇
│   │   ├── NewsScreen.tsx            # 뉴스 피드
│   │   └── SettingsScreen.tsx        # 설정 및 앱 정보
│   └── components/
│       ├── ChartWebView.tsx          # ECharts 2D/3D 차트 (재사용 가능)
│       ├── SensorSelector.tsx        # 센서 선택 수평 스크롤 칩
│       ├── NewsItem.tsx              # 뉴스 카드 컴포넌트
│       └── Categories.tsx            # 카테고리 필터 필
└── assets/                           # 아이콘, 스플래시 이미지, 앱 스크린샷
```


## 데이터 흐름

```
[센서 하드웨어] --(BLE)--> BluetoothScreen (Mock/수동 입력)
                                  |
                                  | addData() (Zustand)
                                  v
                          useSensorStore
                    (16개 센서별 최근 10개 유지)
                                  |
                    +-------------+-------------+
                    |                           |
                    v                           v
              HomeScreen                 RecordedChartScreen
          (실시간 ChartWebView)        (녹화 ChartWebView)
                    |
                    v
            ChatbotScreen
          (센서 데이터 기반 상담)
```

1. BluetoothScreen(또는 HomeScreen의 녹화 버튼)이 1초 간격으로 16개 센서값을 생성한다.
2. Zustand 스토어의 addData가 호출되면 16개 센서별 배열에 데이터를 추가하되, 각 센서당 최근 30개만 유지한다.
3. HomeScreen은 스토어의 data를 구독하고, 변경 시 ChartWebView의 WebView에 ECharts 옵션을 JavaScript injection으로 업데이트한다.
4. 녹화 시 스토어의 recordedData에 스냅샷을 저장하고, RecordedChartScreen에서 이를 읽어서 분석한다.


## 설계 결정과 이유

### WebView 내부에서 ECharts를 렌더링한 이유

React Native에서 복잡한 차트(특히 3D)를 그릴 수 있는 선택지가 제한적이었다. react-native-chart-kit 같은 라이브러리는 2D 기본 차트만 지원했고, 3D bar chart를 그리려면 결국 WebGL 기반 라이브러리가 필요했다. ECharts-GL이 3D 시각화를 잘 지원하고 문서도 풍부해서 선택했는데, React Native에서 쓰려면 WebView 안에서 돌리는 수밖에 없었다.

injectJavaScript로 데이터가 바뀔 때마다 ECharts 옵션을 갱신하는 방식을 썼다. WebView와 React Native가 별도 스레드에서 동작하기 때문에 통신 오버헤드가 있지만, 센서 데이터 업데이트 주기가 1초 단위라서 성능 문제는 발생하지 않았다. 상태관리, 네비게이션, 스타일링 등 나머지 설계 결정은 상단의 리팩토링 내역에 기술했다.


## 트러블슈팅

### 1. ECharts 차트가 WebView 안에서 렌더링되지 않는 문제

초기에 WebView의 source에 HTML을 넣고 ECharts CDN 스크립트를 로드했는데, 차트가 그려지지 않았다. 원인은 두 가지였다.

첫째, div#main에 width/height가 지정되지 않아서 ECharts가 0x0 크기의 캔버스를 생성한 것이다. html, body, #main 전부에 width: 100%, height: 100%를 명시적으로 지정해야 했다.

둘째, injectJavaScript 호출 시점 문제가 있었다. WebView가 아직 HTML을 로드하지 않은 상태에서 ECharts 초기화 코드를 주입하면 echarts가 undefined로 나온다. useEffect의 의존성 배열에 sensorValues를 넣어서 데이터가 준비된 후에만 injection이 동작하도록 했고, WebView 내부에서 DOM 요소 존재 여부를 null 체크하는 방어 코드를 추가했다.

### 2. 차트 전환 시 이전 차트 인스턴스가 남는 문제

2D에서 3D로 전환하거나 센서를 변경할 때 이전 차트가 깨지거나 겹쳐 보이는 현상이 있었다. ECharts는 동일한 DOM에 init을 여러 번 호출하면 인스턴스가 중복 생성되는데, 이전 인스턴스가 정리되지 않으면 메모리 누수와 렌더링 충돌이 발생한다.

해결은 차트를 새로 그리기 전에 echarts.dispose(chartElement)를 호출하는 것이다. window.__chart에 현재 인스턴스 참조를 저장해두고, 다음 렌더링 시 dispose한 뒤 새로 init하는 패턴을 적용했다.

### 3. Context API에서 상태 변경이 감지되지 않던 문제

처음에는 센서 데이터를 단순히 배열에 push하는 방식으로 구현했는데, React가 상태 변화를 감지하지 못했다. push는 기존 배열을 mutate하기 때문에 React의 얕은 비교에서 같은 참조로 판단한다.

스프레드 연산자로 새 배열을 만들어서 불변성을 보장하는 방식으로 수정했다. 데이터가 무한히 쌓이는 것을 방지하기 위해 센서당 10개 초과 시 slice(-10)으로 오래된 데이터를 잘라내는 슬라이딩 윈도우를 적용했다.

이후 Zustand로 전환하면서도 동일한 패턴을 유지했다. Zustand의 set 함수에 콜백을 전달하면 이전 상태를 기반으로 새 상태를 생성하는 안전한 업데이트가 가능하다.

### 4. 챗봇 초기 메시지 중복 전송

Chatbot 화면에 진입할 때 환영 메시지를 자동 추가하도록 useEffect에 넣었는데, React의 Strict Mode나 컴포넌트 리마운트로 인해 메시지가 2번 추가되는 현상이 있었다.

useRef로 hasSentInitial 플래그를 만들어서 한 번 실행한 뒤 true로 세팅하고, 이후 useEffect 재실행 시 스킵하도록 가드를 넣었다. useState가 아닌 useRef를 쓴 이유는 이 값의 변경이 리렌더링을 유발할 필요가 없기 때문이다.

### 5. 네이버 뉴스 API 응답에 HTML 태그가 포함되는 문제

네이버 검색 API의 뉴스 결과에는 title과 description에 검색어 하이라이트용 HTML 태그(`<b>`, `&quot;` 등)가 포함되어 있다. 이걸 그대로 렌더링하면 태그가 텍스트로 보인다.

정규식으로 HTML 태그(`/<[^>]*>/g`)와 HTML 엔티티(`/&[^;]+;/g`)를 제거하는 cleanHtml 함수를 NewsItem 컴포넌트에 적용했다.

### 6. BLE 모듈 Expo Go 호환성 문제

react-native-ble-plx를 설치하고 app.json에 블루투스 권한을 추가했지만, Expo Go에서는 네이티브 모듈을 사용할 수 없다는 에러가 발생했다. Expo Go는 사전 번들된 네이티브 모듈만 지원하고, ble-plx처럼 별도 네이티브 빌드가 필요한 라이브러리는 dev client를 거쳐야 한다.

하드웨어가 항상 준비된 환경이 아니었기 때문에 Mock 데이터 생성 방식을 병행하기로 했다. BluetoothScreen에서 시작/정지 토글로 랜덤 데이터를 1초마다 생성하는 것이 그 결과다. 실제 하드웨어 연동은 EAS Build를 통해 커스텀 dev client를 만들면 해결 가능하다.

### 7. NativeWind className이 서드파티 컴포넌트에서 동작하지 않는 문제

NativeWind의 babel 트랜스폼은 React Native 코어 컴포넌트(View, Text, TouchableOpacity 등)의 className prop을 style로 변환한다. 그러나 react-native-webview의 WebView 같은 서드파티 컴포넌트에서는 className이 무시될 수 있다.

해결책으로 WebView에는 className 대신 style prop을 직접 사용하고, WebView를 감싸는 View 컨테이너에만 NativeWind 클래스를 적용했다. 이렇게 하면 레이아웃 관련 스타일은 NativeWind로, 서드파티 고유 스타일은 인라인으로 분리되어 충돌이 없다.


## 한계점 및 개선 방향

- **API 키 관리**: GPT-4 API 키, 네이버 API 키가 소스 코드에 임시값으로 남아 있다. 환경변수 파일로 분리가 필요하다.
- **BLE 실제 연동**: Mock 데이터를 실제 BLE 수신 로직으로 교체하려면 EAS Build 기반 커스텀 dev client 환경이 필요하다.
- **에러 처리**: API 호출 실패 시 Alert을 사용하고 있으나, 전역 에러 처리와 재시도 로직이 부족하다.
- **오프라인 데이터**: 녹화 데이터가 앱 종료 시 사라진다. AsyncStorage나 expo-file-system으로 영구 저장이 필요하다.
- **테스트 부재**: 단위 테스트나 E2E 테스트가 없다. Zustand 스토어의 슬라이딩 윈도우 로직, 챗봇의 메시지 관리 로직은 테스트가 있어야 안전하다.
- **접근성**: 차트가 WebView 기반이라 스크린 리더가 접근하지 못한다. 대체 텍스트 제공이 필요하다.


## 실행 방법

```bash
# 의존성 설치
npm install --legacy-peer-deps

# Expo 개발 서버 실행
npx expo start

# Android
npx expo start --android

# iOS (macOS 필요)
npx expo start --ios
```

> 블루투스 기능을 실기기에서 테스트하려면 Expo Go가 아닌 dev client가 필요하다.
> `npx expo prebuild` 후 네이티브 빌드를 진행해야 한다.


## 이 프로젝트에서 얻은 것

이 프로젝트는 **하드웨어 입력 → 무선 통신 → 실시간 렌더링**으로 이어지는 전체 파이프라인을 직접 만들어본 경험이다.

| 이 프로젝트 | 게임 클라이언트 개발 |
|------|------|
| 아두이노 센서 입력 수신 및 파싱 | 게임패드, VR 컨트롤러 등 외부 입력 장치 처리 |
| BLE 실시간 데이터 스트리밍 + 버퍼 관리 | 멀티플레이어 네트워크 동기화, 서버-클라이언트 상태 관리 |
| 60fps 애니메이션 최적화 (UI 스레드 분리) | 게임 루프 성능 최적화, 렌더링 파이프라인 |
| Zustand 상태 관리 + 선택적 구독 | 게임 오브젝트 상태 관리, ECS 패턴 |
| WebGL 3D 차트 렌더링 | 3D 그래픽스 파이프라인 이해 |
| TypeScript 타입 시스템 설계 | C# 기반 Unity 개발에서의 타입 안정성 경험 |
