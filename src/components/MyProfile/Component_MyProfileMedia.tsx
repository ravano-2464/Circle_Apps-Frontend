import { getMyThreads } from "@/libs/api/call/thread";
import { AspectRatio, Image, Text } from "@chakra-ui/react";
import React, { useEffect, useMemo, useState } from "react";
import Modal_ImageLightbox from "../Modals/Modal_ImageLightbox";

interface IProps {
  userId: number;
  image?: IImage[];
}

interface IImage {
  id?: number;
  image: string;
}

const Component_MyProfileMedia: React.FC<IProps> = () => {
  const [threadUser, setThreadUser] = useState<IProps[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const getThreadByUserIdFunc = async () => {
    try {
      const res = await getMyThreads();
      setThreadUser(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getThreadByUserIdFunc();
  }, []);

  const allImages = useMemo(
    () =>
      threadUser.flatMap((post) =>
        (post.image || []).map((img) => img.image)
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
        {threadUser?.map((post, postIdx) => (
          <React.Fragment key={post.userId ?? postIdx}>
            {post?.image?.map((img: IImage, idx: number) => {
              const currentIdx = runningIndex++;
              return (
                <AspectRatio
                  key={img.id ?? `${postIdx}-${idx}`}
                  ratio={16 / 9}
                >
                  <Image
                    cursor="pointer"
                    objectFit="cover"
                    src={img.image}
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

export default Component_MyProfileMedia;
