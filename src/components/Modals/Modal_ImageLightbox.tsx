import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Flex,
  IconButton,
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalOverlay,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiRotateCcw,
  FiX,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface IImageLightboxProps {
  images: string[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

const Modal_ImageLightbox: React.FC<IImageLightboxProps> = ({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(
        Math.min(Math.max(0, initialIndex), Math.max(0, images.length - 1))
      );
      setZoom(1);
    }
  }, [isOpen, initialIndex, images.length]);

  const handlePrev = useCallback(() => {
    if (images.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setZoom(1);
  }, [images.length]);

  const handleNext = useCallback(() => {
    if (images.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setZoom(1);
  }, [images.length]);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "+" || e.key === "=") handleZoomIn();
      if (e.key === "-") handleZoomOut();
      if (e.key === "0") handleResetZoom();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handlePrev, handleNext, handleZoomIn, handleZoomOut, handleResetZoom]);

  const currentSrc = images[currentIndex] || "";

  const handleDownload = async () => {
    if (!currentSrc || downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(currentSrc);
      if (!response.ok) throw new Error("Failed to fetch image");
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const ext = blob.type.split("/")[1]?.split(";")[0] || "jpg";
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `circle-image-${currentIndex + 1}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement("a");
      link.href = currentSrc;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = `circle-image-${currentIndex + 1}`;
      link.click();
      toast.info("Opened image in a new tab for download");
    } finally {
      setDownloading(false);
    }
  };

  if (!images.length) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" isCentered>
      <ModalOverlay bg="rgba(0, 0, 0, 0.92)" backdropFilter="blur(6px)" />
      <ModalContent bg="transparent" boxShadow="none" m={0}>
        <ModalBody p={0} display="flex" flexDirection="column" h="100vh">
          {/* Top toolbar */}
          <Flex
            px={4}
            py={3}
            align="center"
            justify="space-between"
            bg="rgba(0, 0, 0, 0.55)"
            zIndex={10}
          >
            <Text color="white" fontSize="sm" fontWeight="semibold">
              {currentIndex + 1} / {images.length}
            </Text>

            <Flex align="center" gap={2}>
              <Tooltip label={t("zoomOut")}>
                <IconButton
                  aria-label="Zoom out"
                  icon={<FiZoomOut size={18} />}
                  size="sm"
                  variant="ghost"
                  color="white"
                  _hover={{ bg: "whiteAlpha.200" }}
                  isDisabled={zoom <= MIN_ZOOM}
                  onClick={handleZoomOut}
                />
              </Tooltip>

              <Tooltip label={t("resetZoom")}>
                <Box
                  as="button"
                  type="button"
                  px={2}
                  py={1}
                  borderRadius="md"
                  fontSize="xs"
                  fontWeight="semibold"
                  color="white"
                  bg="whiteAlpha.100"
                  _hover={{ bg: "whiteAlpha.200" }}
                  onClick={handleResetZoom}
                >
                  {Math.round(zoom * 100)}%
                </Box>
              </Tooltip>

              <Tooltip label={t("zoomIn")}>
                <IconButton
                  aria-label="Zoom in"
                  icon={<FiZoomIn size={18} />}
                  size="sm"
                  variant="ghost"
                  color="white"
                  _hover={{ bg: "whiteAlpha.200" }}
                  isDisabled={zoom >= MAX_ZOOM}
                  onClick={handleZoomIn}
                />
              </Tooltip>

              <Tooltip label="Reset">
                <IconButton
                  aria-label="Reset zoom"
                  icon={<FiRotateCcw size={16} />}
                  size="sm"
                  variant="ghost"
                  color="white"
                  _hover={{ bg: "whiteAlpha.200" }}
                  onClick={handleResetZoom}
                />
              </Tooltip>

              <Tooltip label={t("downloadImage")}>
                <IconButton
                  aria-label="Download image"
                  icon={<FiDownload size={18} />}
                  size="sm"
                  variant="ghost"
                  color="white"
                  _hover={{ bg: "#04a51e" }}
                  isLoading={downloading}
                  onClick={handleDownload}
                />
              </Tooltip>

              <Tooltip label={t("closeEsc")}>
                <IconButton
                  aria-label="Close lightbox"
                  icon={<FiX size={20} />}
                  size="sm"
                  variant="ghost"
                  color="white"
                  _hover={{ bg: "red.500" }}
                  onClick={onClose}
                />
              </Tooltip>
            </Flex>
          </Flex>

          {/* Main image viewport */}
          <Flex
            flex={1}
            position="relative"
            align="center"
            justify="center"
            overflow="auto"
            px={12}
            py={4}
            onClick={onClose}
          >
            {images.length > 1 && (
              <IconButton
                aria-label="Previous image"
                icon={<FiChevronLeft size={28} />}
                position="fixed"
                left={4}
                top="50%"
                transform="translateY(-50%)"
                zIndex={15}
                borderRadius="full"
                bg="rgba(0, 0, 0, 0.65)"
                color="white"
                _hover={{ bg: "#04a51e" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
              />
            )}

            <Image
              src={currentSrc}
              alt={`Preview ${currentIndex + 1}`}
              maxH="82vh"
              maxW="88vw"
              objectFit="contain"
              borderRadius="8px"
              userSelect="none"
              cursor={zoom > 1 ? "zoom-out" : "zoom-in"}
              transform={`scale(${zoom})`}
              transition="transform 0.2s ease"
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setZoom((prev) => (prev > 1 ? 1 : 2));
              }}
            />

            {images.length > 1 && (
              <IconButton
                aria-label="Next image"
                icon={<FiChevronRight size={28} />}
                position="fixed"
                right={4}
                top="50%"
                transform="translateY(-50%)"
                zIndex={15}
                borderRadius="full"
                bg="rgba(0, 0, 0, 0.65)"
                color="white"
                _hover={{ bg: "#04a51e" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
              />
            )}
          </Flex>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <Flex
              px={4}
              py={3}
              gap={2}
              justify="center"
              align="center"
              bg="rgba(0, 0, 0, 0.55)"
              overflowX="auto"
            >
              {images.map((src, idx) => (
                <Box
                  key={`${src}-${idx}`}
                  as="button"
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setZoom(1);
                  }}
                  borderRadius="6px"
                  overflow="hidden"
                  border="2px solid"
                  borderColor={idx === currentIndex ? "#04a51e" : "transparent"}
                  opacity={idx === currentIndex ? 1 : 0.55}
                  _hover={{ opacity: 1 }}
                  flexShrink={0}
                >
                  <Image
                    src={src}
                    alt={`Thumbnail ${idx + 1}`}
                    w="48px"
                    h="48px"
                    objectFit="cover"
                  />
                </Box>
              ))}
            </Flex>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default Modal_ImageLightbox;
