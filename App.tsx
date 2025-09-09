import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Image,
  Modal,
  FlatList,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { Ionicons } from "@expo/vector-icons";

const SCREEN = Dimensions.get("window");
const GRID = { COLS: 3, GAP: 2 };
const ITEM_SIZE = Math.floor(
  (SCREEN.width - GRID.GAP * (GRID.COLS - 1)) / GRID.COLS
);
const ZOOM_LEVELS = [0, 0.5, 1]; 

const useMediaPermission = () => {
  const [granted, setGranted] = useState<boolean | null>(null);
  useEffect(() => {
    MediaLibrary.getPermissionsAsync()
      .then((res) => setGranted(res.status === "granted"))
      .catch(() => setGranted(false));
  }, []);
  const request = async () => {
    const res = await MediaLibrary.requestPermissionsAsync();
    setGranted(res.status === "granted");
    return res.status === "granted";
  };
  return [granted, request] as const;
};

const CameraAppV2 = () => {
  
  const [camPerm, askCamPerm] = useCameraPermissions();
  const [mediaPerm, askMediaPerm] = useMediaPermission();

  
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [facing, setFacing] = useState<"front" | "back">("back");
  const [torch, setTorch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [gallery, setGallery] = useState<{ id: string; uri: string }[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [thumb, setThumb] = useState<string | null>(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  const camRef = useRef<CameraView | null>(null);

  
  useEffect(() => {
    if (mediaPerm) {
      MediaLibrary.getAssetsAsync({
        mediaType: [MediaLibrary.MediaType.photo],
        sortBy: [MediaLibrary.SortBy.creationTime],
        first: 1,
      })
        .then((res) => setThumb(res.assets?.[0]?.uri ?? null))
        .catch(() => {});
    }
  }, [mediaPerm]);

  // ถ่ายรูป
  const snap = useCallback(async () => {
    if (!camRef.current) return;
    try {
      const res: any = await (camRef.current as any).takePictureAsync({
        quality: 1,
      });
      setPhotoUri(res?.uri ?? res?.assets?.[0]?.uri ?? null);
    } catch {
      Alert.alert("ถ่ายรูปไม่สำเร็จ", "โปรดลองใหม่");
    }
  }, []);

  
  const save = useCallback(async () => {
    if (!photoUri) return;
    let allowed = mediaPerm;
    if (!allowed) allowed = await askMediaPerm();
    if (!allowed) return Alert.alert("ต้องการสิทธิ์", "โปรดอนุญาตคลังภาพ");
    setSaving(true);
    try {
      const asset = await MediaLibrary.createAssetAsync(photoUri);
      setPhotoUri(null);
      setThumb(asset?.uri ?? photoUri);
      if (galleryOpen) loadGallery();
      Alert.alert("บันทึกสำเร็จ", "รูปถูกบันทึกแล้ว");
    } catch {
      Alert.alert("บันทึกไม่สำเร็จ", "โปรดลองใหม่");
    } finally {
      setSaving(false);
    }
  }, [photoUri, mediaPerm, askMediaPerm, galleryOpen]);

  
  const loadGallery = useCallback(async () => {
    setGalleryLoading(true);
    try {
      const res = await MediaLibrary.getAssetsAsync({
        mediaType: [MediaLibrary.MediaType.photo],
        sortBy: [MediaLibrary.SortBy.creationTime],
        first: 60,
      });
      setGallery(res.assets.map((a) => ({ id: a.id, uri: (a as any).uri })));
    } catch {}
    setGalleryLoading(false);
  }, []);

  
  const openGallery = useCallback(async () => {
    let allowed = mediaPerm;
    if (!allowed) allowed = await askMediaPerm();
    if (!allowed) return;
    await loadGallery();
    setGalleryOpen(true);
  }, [mediaPerm, askMediaPerm, loadGallery]);

  
  if (!camPerm) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.info}>Loading camera permission…</Text>
      </SafeAreaView>
    );
  }

  if (!camPerm.granted) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.title}>ต้องการสิทธิ์กล้อง</Text>
        <Text style={styles.info}>แอพนี้ต้องการสิทธิ์กล้องเพื่อถ่ายรูป</Text>
        <Pressable style={styles.button} onPress={askCamPerm}>
          <Text style={styles.buttonText}>อนุญาต</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  
  if (photoUri) {
    return (
      <SafeAreaView style={styles.container}>
        <Image
          source={{ uri: photoUri }}
          style={styles.preview}
          resizeMode="cover"
        />
        <View style={styles.bottomBar}>
          <Pressable style={styles.roundBtn} onPress={() => setPhotoUri(null)}>
            <Ionicons name="camera-reverse" size={22} color="#E5E7EB" />
            <Text style={styles.roundBtnText}>ถ่ายใหม่</Text>
          </Pressable>
          <Pressable style={styles.saveBtn} onPress={save} disabled={saving}>
            <Ionicons
              name="save"
              size={20}
              color="#fff"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.saveBtnText}>
              {saving ? "กำลังบันทึก…" : "บันทึก"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

 
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraWrap}>
        <CameraView
          ref={camRef as any}
          style={styles.camera}
          facing={facing}
          enableTorch={torch && facing === "back"}
          zoom={ZOOM_LEVELS[zoomIndex]}
        />
        
        <View pointerEvents="none" style={styles.grid}>
          {[1, 2].map((i) => (
            <View
              key={"v" + i}
              style={[styles.lineV, { left: `${i * 33.33}%` }]}
            />
          ))}
          {[1, 2].map((i) => (
            <View
              key={"h" + i}
              style={[styles.lineH, { top: `${i * 33.33}%` }]}
            />
          ))}
        </View>
        
        <View style={styles.topBar}>
          <Pressable
            onPress={() => setTorch((t) => !t)}
            style={[styles.iconPill, torch ? styles.iconPillActive : null]}
            disabled={facing === "front"}
          >
            <Ionicons
              name={torch ? "flashlight" : "flashlight-outline"}
              size={20}
              color={facing === "front" ? "#9CA3AF" : "#fff"}
            />
          </Pressable>
          <View style={styles.zoomGroup}>
            {["1x", "2x", "3x"].map((lbl, i) => (
              <Pressable
                key={lbl}
                onPress={() => setZoomIndex(i)}
                style={[
                  styles.zoomBtn,
                  i === zoomIndex && styles.zoomBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.zoomText,
                    i === zoomIndex && styles.zoomTextActive,
                  ]}
                >
                  {lbl}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        
        <View style={styles.bottomControls}>
          <Pressable onPress={openGallery} style={styles.thumbBtn}>
            {thumb ? (
              <Image source={{ uri: thumb }} style={styles.thumbImg} />
            ) : (
              <View style={[styles.thumbImg, styles.thumbPh]}>
                <Ionicons name="images-outline" size={20} color="#9CA3AF" />
              </View>
            )}
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.shutterOuter,
              pressed && { transform: [{ scale: 0.96 }] },
            ]}
            onPress={snap}
          >
            <View style={styles.shutterInner} />
          </Pressable>
          <Pressable
            onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
            style={styles.roundIconBtn}
          >
            <Ionicons name="camera-reverse" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>
      
      <Modal
        visible={galleryOpen}
        animationType="slide"
        onRequestClose={() => setGalleryOpen(false)}
      >
        <SafeAreaView style={styles.galleryCont}>
          <View style={styles.galleryHeader}>
            <Pressable
              onPress={() => setGalleryOpen(false)}
              style={styles.headerIcon}
            >
              <Ionicons name="chevron-down" size={24} color="#fff" />
            </Pressable>
            <Text style={styles.galleryTitle}>คลังรูปภาพ</Text>
            <View style={{ width: 32 }} />
          </View>
          <View style={styles.galleryBody}>
            {galleryLoading ? (
              <View style={styles.center}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.info}>กำลังโหลด…</Text>
              </View>
            ) : (
              <FlatList
                data={gallery}
                keyExtractor={(item) => item.id}
                numColumns={3}
                renderItem={({ item }) => (
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.galleryItem}
                  />
                )}
                contentContainerStyle={styles.galleryList}
              />
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
  },
  title: { fontSize: 20, color: "#fff", marginBottom: 8, fontWeight: "600" },
  info: { fontSize: 16, color: "#ddd", textAlign: "center", marginBottom: 16 },
  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  cameraWrap: { flex: 1, position: "relative", backgroundColor: "#000" },
  camera: { flex: 1, width: "100%" },
  grid: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  lineV: {
    position: "absolute",
    width: 1,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  lineH: {
    position: "absolute",
    height: 1,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  preview: { flex: 1, width: "100%", backgroundColor: "#000" },
  topBar: {
    position: "absolute",
    top: 16,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.55)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bottomControls: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  thumbBtn: {
    width: 56,
    height: 56,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#374151",
    backgroundColor: "#0b0f17",
    alignItems: "center",
    justifyContent: "center",
  },
  thumbImg: { width: "100%", height: "100%" },
  thumbPh: { alignItems: "center", justifyContent: "center" },
  roundIconBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
  },
  iconPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  iconPillActive: {
    backgroundColor: "rgba(79,70,229,0.65)",
    borderColor: "rgba(255,255,255,0.12)",
  },
  roundBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151",
    backgroundColor: "#111827",
  },
  roundBtnText: { color: "#E5E7EB", fontSize: 15, fontWeight: "700" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  galleryCont: { flex: 1, backgroundColor: "#000" },
  galleryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#111827",
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  galleryTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
  galleryBody: { flex: 1, padding: GRID.GAP },
  galleryItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    marginRight: GRID.GAP,
    marginBottom: GRID.GAP,
    backgroundColor: "#0b0f17",
  },
  galleryList: { paddingBottom: 24 },
  zoomGroup: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 999,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  zoomBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  zoomBtnActive: { backgroundColor: "rgba(79,70,229,0.65)" },
  zoomText: { color: "#ddd", fontSize: 13, fontWeight: "600" },
  zoomTextActive: { color: "#fff" },
});

export default CameraAppV2;
