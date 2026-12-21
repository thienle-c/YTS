# API thử nghiệm V2

Trục X sang phải, Y lên, đơn vị mét. Tọa độ vẽ 600×1000, điểm chân y=975, card cao 2,25 m. Góc điều khiển theo độ, yaw bổ sung của mesh theo radian. Mọi hàm lấy số frame tuyệt đối.

```js
import {options} from './engine-v2/profiles/options.mjs'
import {opt,prepare} from './engine-v2/core/runtime.mjs'
import {sample} from './engine-v2/motion/cycles.mjs'
import {compose,direct} from './engine-v2/camera/director.mjs'

Object.assign(opt,options(9,{style:'B',light:'B',quality:'Balanced',cameraV2:false}))
const outfit={seed:21,skin:'#eec193',hair:'#643237',tunic:'#227ca9',
  pants:'#443654',belt:'#633948',build:1.04,headWidth:.98,headHeight:1.03,bag:true}
const {o}=sample('wave',12,outfit.seed)
const a={x:-.45,y:0,z:0,actor:{id:0,outfit,o:{...o,expr:'smug',
  bodyYaw:25,headYaw:43,headPitch:3,look:1,turnProgress:.8}}}
const cameraPlan=direct(compose('two',[0,1.2,0]),{u:.4,arc:.1,dolly:-.3})
```

Đây là dữ liệu cho adapter. Cần giữ cả key và draw cũ khi muốn tắt thiết kế mới. id số nguyên không âm. Chọn helmet, cap, backpack hoặc bag theo thiết kế. Không dùng mẫu trang phục làm bằng chứng lịch sử.

## Các điểm gọi

- Tạo một lần bằng prepare(scene, THREE, world, M, particles, clouds, camera). M phải có vật liệu như fixture, particles dùng userData.dustMat, camera là PerspectiveCamera. Gọi start(f,L,C,S) trước applyLight trên bản sao preset. Tạo camera từ C và cập nhật matrix trước actors(list,W,C).
- Gọi adapt(card,actor) trước draw và paint(card,actor,camera) sau đặt transform, tint. Giữ cả depth material và normal map đồng bộ. Cuối phiên gọi dispose(), giải phóng tài nguyên gốc của host và đóng browser. Thiết kế hiện dùng một context trên mỗi trang và window.probe.
- opt có lightingV2, characterDesignV2, multiAngleV2, facialAnimationV2, bodyRigV2, secondaryMotionV2, environmentV2, particlesV2, cameraV2, performanceV2. Các cờ độc lập khi đặt, nét mặt và xương cần renderer nhân vật mới để có hình. options(0) dùng artwork cũ. Dùng entry V1 cho rollback hoàn toàn.
- Ánh sáng A nhẹ, B cân bằng, C kịch tính. Đặt light và preset day, golden, twist hoặc mono. az là độ, không tham gia key của card. Shader làm việc sau giải mã sRGB, giữ alpha và dùng normal giải tích gần đúng cho đầu và thân.
- Pose nhận facing từ −1 đến 1, bodyYaw, headYaw, headPitch, look, eyeTarget hoặc lookAt là [x,y,z], turnProgress từ 0 đến 1. Đặt look tường minh khi muốn liếc độc lập. Hướng tính tương đối với camera.
- Xem 20 biểu cảm trong expressions/face.mjs. Dùng from, expr và mix để chuyển. Ví dụ từ deadpan sang shocked, giữ 12 frame rồi thay mix trong 3 frame. Đặt blink theo seed từng người. Không dùng âm tiết lời kể làm lip-sync.
- sample(action,f,seed) cho pose, vị trí X gợi ý và prop. Di chuyển theo x tính bằng mét và phase theo quãng đường. Dùng R/L là wave, cheek, point, grip, fist hoặc belly. Đặt grip.point theo neo 3D và grip.weight từ 0 đến 1. Điểm phải trong tầm với. Mô hình nắm một tay theo hình chiếu và IK hai đoạn, không giải lực tiếp xúc 3D tổng quát.
- Camera dùng compose(type,target) và direct(camera,plan) trên dữ liệu mới ở từng frame. u từ 0 đến 1, arc theo radian, dolly/crane theo mét, zoom/roll theo độ. Đặt focus theo khoảng cách hoặc rack trong dofAt. avoid dùng vùng cấm tròn XZ, diagnose nhận danh sách hộp [left,top,right,bottom] theo pixel. Chọn đường đi liên tục, giữ cùng phía trục thoại. Không có bộ tự dựng mọi shot.
- Preview dùng hệ số phủ 0,58, Balanced 1, Quality 1,4 và giữ nguyên pose. Card gần từ 1450 px dùng 1200×2000. Các mức còn lại 600×1000, 300×500, 150×250. Không bật forceHeight ngoài phép đo cô lập.
