import { getThreadByUserId } from "@/libs/api/call/thread";
import { IThread } from "@/type/app";
import { AspectRatio, Image, Text } from "@chakra-ui/react";
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Modal_ImageLightbox from "../Modals/Modal_ImageLightbox";

const Component_ProfileMedia: React.FC = () => {
  const [threadUser, setThreadUser] = useState<IThread[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const { userId } = useParams();

  const getThreadByUserIdFunc = React.useCallback(async () => {
    try {
      const res = await getThreadByUserId(Number(userId));
      setThreadUser(res.data.data);
    } catch (error) {
      console.log(error);
    }
  }, [userId]);

  useEffect(() => {
    getThreadByUserIdFunc();
  }, [getThreadByUserIdFunc]);

  const allImages = useMemo(
    () =>
      threadUser.flatMap((post) =>
        (post.image || [])
          .map((img) => img.image)
          .filter((src): src is string => Boolean(src))
      ),
    [threadUser]
  );

  let runningIndex = 0;

  return (
    <>
      {allImages.length === 0 && (
        <Text color="gray" textAlign="center" py={8}>
          No media yet
        </Text>
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto auto auto",
          gap: "4px",
        }}
      >
        {threadUser?.map((post) => (
          <React.Fragment key={post.id}>
            {post.image &&
              post.image.map((img, idx) => {
                const currentIdx = runningIndex++;
                return (
                  <AspectRatio key={img.id ?? `${post.id}-${idx}`} ratio={1 / 1}>
                    <Image
                      src={img.image}
                      objectFit="cover"
                      cursor="pointer"
                      _hover={{ opacity: 0.85 }}
                      onClick={() => {
                        setLightboxIndex(currentIdx);
                        setLightboxOpen(true);
                      }}
                    />
                  </AspectRatio>
                );
              })}
          </React.Fragment>
        ))}
      </div>

      <Modal_ImageLightbox
        isOpen={lightboxOpen}
        images={allImages}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
};

export default Component_ProfileMedia;
